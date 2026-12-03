'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface PropuestaResumen {
  id: string;
  titulo: string;
  camaraOrigen: string;
  estado: string;
  createdAt: string;
  usuario?: {
    nombre: string;
  };
}

interface Metrics {
  totalPropuestas: number;
  pendientes: number;
  enRevision: number;
  aprobadas: number;
  rechazadas: number;
  observadas: number;
  totalUsuarios: number;
  totalCategorias: number;
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<Metrics>({
    totalPropuestas: 0,
    pendientes: 0,
    enRevision: 0,
    aprobadas: 0,
    rechazadas: 0,
    observadas: 0,
    totalUsuarios: 0,
    totalCategorias: 0,
  });
  const [recientes, setRecientes] = useState<PropuestaResumen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [resPropuestas, resUsuarios, resCategorias] = await Promise.all([
          fetch('/api/propuestas?limit=50').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/admin/usuarios').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/admin/categorias').then((r) => (r.ok ? r.json() : null)),
        ]);

        const propuestas: PropuestaResumen[] = Array.isArray(resPropuestas?.propuestas)
          ? resPropuestas.propuestas
          : Array.isArray(resPropuestas)
          ? resPropuestas
          : [];

        const usuariosList = Array.isArray(resUsuarios?.usuarios)
          ? resUsuarios.usuarios
          : Array.isArray(resUsuarios)
          ? resUsuarios
          : [];

        const categoriasList = Array.isArray(resCategorias?.categorias)
          ? resCategorias.categorias
          : Array.isArray(resCategorias)
          ? resCategorias
          : [];

        const pendientes = propuestas.filter((p) => p.estado === 'PENDIENTE').length;
        const enRevision = propuestas.filter((p) => p.estado === 'EN_REVISION').length;
        const aprobadas = propuestas.filter((p) => p.estado === 'APROBADA').length;
        const rechazadas = propuestas.filter((p) => p.estado === 'RECHAZADA').length;
        const observadas = propuestas.filter((p) => p.estado === 'OBSERVADA').length;

        setMetrics({
          totalPropuestas: propuestas.length,
          pendientes,
          enRevision,
          aprobadas,
          rechazadas,
          observadas,
          totalUsuarios: usuariosList.length,
          totalCategorias: categoriasList.length,
        });

        const paraRevisar = propuestas.filter(
          (p) => p.estado === 'PENDIENTE' || p.estado === 'EN_REVISION'
        );
        setRecientes(paraRevisar.length > 0 ? paraRevisar.slice(0, 5) : propuestas.slice(0, 5));
      } catch (e) {
        console.error('Error al cargar métricas del dashboard:', e);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  function renderBadge(estado: string) {
    const styles: Record<string, string> = {
      BORRADOR: 'bg-slate-100 text-slate-700',
      PENDIENTE: 'bg-amber-100 text-amber-800 border-amber-300',
      EN_REVISION: 'bg-blue-100 text-blue-800 border-blue-300',
      APROBADA: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      RECHAZADA: 'bg-rose-100 text-rose-800 border-rose-300',
      OBSERVADA: 'bg-orange-100 text-orange-800 border-orange-300',
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[estado] || 'bg-slate-100 text-slate-700'}`}>
        {estado.replace('_', ' ')}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard de Administración</h1>
          <p className="text-sm text-slate-600">
            Resumen de actividad parlamentaria y gestión del sistema.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/revision"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors"
          >
            Ir a Bandeja de Revisión
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500 bg-white rounded-lg border border-slate-200">
          Cargando datos del panel...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold uppercase text-slate-500">Pendientes</span>
              <p className="text-3xl font-bold text-amber-600 mt-1">{metrics.pendientes}</p>
              <p className="text-xs text-slate-500 mt-1">Requieren atención</p>
            </div>
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold uppercase text-slate-500">En Revisión</span>
              <p className="text-3xl font-bold text-blue-600 mt-1">{metrics.enRevision}</p>
              <p className="text-xs text-slate-500 mt-1">En evaluación</p>
            </div>
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold uppercase text-slate-500">Aprobadas</span>
              <p className="text-3xl font-bold text-emerald-600 mt-1">{metrics.aprobadas}</p>
              <p className="text-xs text-slate-500 mt-1">Leyes sancionadas</p>
            </div>
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-xs font-semibold uppercase text-slate-500">Usuarios</span>
              <p className="text-3xl font-bold text-slate-800 mt-1">{metrics.totalUsuarios}</p>
              <p className="text-xs text-slate-500 mt-1">Registrados</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/admin/revision"
              className="p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-400 hover:shadow-sm transition-all block"
            >
              <h3 className="font-semibold text-slate-900">Bandeja de Revisión</h3>
              <p className="text-xs text-slate-600 mt-1">
                Aprobar, observar o rechazar proyectos de ley enviados.
              </p>
            </Link>
            <Link
              href="/admin/usuarios"
              className="p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-400 hover:shadow-sm transition-all block"
            >
              <h3 className="font-semibold text-slate-900">Gestión de Usuarios</h3>
              <p className="text-xs text-slate-600 mt-1">
                Administrar usuarios, estados y asignación de roles.
              </p>
            </Link>
            <Link
              href="/admin/categorias"
              className="p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-400 hover:shadow-sm transition-all block"
            >
              <h3 className="font-semibold text-slate-900">Categorías Temáticas</h3>
              <p className="text-xs text-slate-600 mt-1">
                Crear y editar clasificaciones parlamentarias.
              </p>
            </Link>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-base font-semibold text-slate-900">
                Últimas Propuestas para Revisión
              </h2>
              <Link
                href="/admin/revision"
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Ver todas →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Título</th>
                    <th className="py-3 px-4 font-semibold">Cámara</th>
                    <th className="py-3 px-4 font-semibold">Estado</th>
                    <th className="py-3 px-4 font-semibold text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {recientes.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-400">
                        No hay propuestas pendientes en la bandeja.
                      </td>
                    </tr>
                  ) : (
                    recientes.map((prop) => (
                      <tr key={prop.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-900 max-w-xs truncate">
                          {prop.titulo}
                        </td>
                        <td className="py-3 px-4 capitalize text-xs">
                          {prop.camaraOrigen ? prop.camaraOrigen.toLowerCase() : '-'}
                        </td>
                        <td className="py-3 px-4">{renderBadge(prop.estado)}</td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/admin/revision/${prop.id}`}
                            className="text-xs font-medium text-blue-600 hover:underline"
                          >
                            Evaluar
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
