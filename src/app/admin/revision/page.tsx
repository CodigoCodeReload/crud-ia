'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface PropuestaItem {
  id: string;
  titulo: string;
  resumen: string;
  camaraOrigen: 'SENADORES' | 'DIPUTADOS';
  estado: 'PENDIENTE' | 'EN_REVISION';
  createdAt: string;
  categoria?: {
    id: string;
    nombre: string;
  };
  usuario?: {
    nombre: string;
    cedula: string;
  };
}

export default function AdminRevisionPage() {
  const [propuestas, setPropuestas] = useState<PropuestaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [busqueda, setBusqueda] = useState('');
  const [camaraFiltro, setCamaraFiltro] = useState<string>('TODAS');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('TODOS');

  useEffect(() => {
    async function cargarPropuestas() {
      try {
        setLoading(true);
        const res = await fetch('/api/propuestas?estado=PENDIENTE,EN_REVISION');
        if (!res.ok) {
          throw new Error('Error al cargar la bandeja de revisión');
        }
        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.propuestas || [];
        setPropuestas(lista);
      } catch (err: any) {
        setError(err.message || 'Ocurrió un error inesperado');
      } finally {
        setLoading(false);
      }
    }

    cargarPropuestas();
  }, []);

  const propuestasFiltradas = propuestas.filter((prop) => {
    const coincideTitulo =
      prop.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      prop.resumen.toLowerCase().includes(busqueda.toLowerCase()) ||
      (prop.usuario?.nombre || '').toLowerCase().includes(busqueda.toLowerCase());

    const coincideCamara = camaraFiltro === 'TODAS' || prop.camaraOrigen === camaraFiltro;
    const coincideEstado = estadoFiltro === 'TODOS' || prop.estado === estadoFiltro;

    return coincideTitulo && coincideCamara && coincideEstado;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bandeja de Revisión Parlamentaria</h1>
          <p className="text-slate-600 text-sm">
            Evalúe, observe, rechace o apruebe proyectos de ley pendientes de dictamen.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
            {propuestasFiltradas.length} propuesta(s)
          </span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Buscar por título, resumen o autor</label>
          <input
            type="text"
            placeholder="Ej: Comercio electrónico, Ley de Salud..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="w-full md:w-48">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Cámara de Origen</label>
          <select
            value={camaraFiltro}
            onChange={(e) => setCamaraFiltro(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="TODAS">Todas las cámaras</option>
            <option value="SENADORES">Senadores</option>
            <option value="DIPUTADOS">Diputados</option>
          </select>
        </div>

        <div className="w-full md:w-48">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
          <select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="TODOS">Todos los estados</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_REVISION">En Revisión</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-lg border border-slate-200 text-center text-slate-500">
          Cargando propuestas en revisión...
        </div>
      ) : error ? (
        <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      ) : propuestasFiltradas.length === 0 ? (
        <div className="bg-white p-8 rounded-lg border border-slate-200 text-center text-slate-500">
          No se encontraron propuestas pendientes de revisión con los filtros aplicados.
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Título / Proyecto</th>
                  <th className="px-4 py-3">Cámara</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Proponente</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {propuestasFiltradas.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 max-w-xs truncate">
                      <div>{prop.titulo}</div>
                      <div className="text-xs text-slate-500 truncate">{prop.resumen}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-semibold rounded ${
                          prop.camaraOrigen === 'SENADORES'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {prop.camaraOrigen}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {prop.categoria?.nombre || 'General'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {prop.usuario?.nombre || 'Ciudadano'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full ${
                          prop.estado === 'PENDIENTE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {prop.estado === 'PENDIENTE' ? 'Pendiente' : 'En Revisión'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/revision/${prop.id}`}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                      >
                        Evaluar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
