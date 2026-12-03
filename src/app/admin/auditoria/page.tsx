'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface UsuarioAuditoria {
  id: string;
  nombre: string;
  email: string;
  cedula: string;
}

interface AuditoriaItem {
  id: string;
  accion: string;
  entidad: string;
  entidadId: string | null;
  detalles: any;
  ip: string | null;
  createdAt: string;
  usuarioId: string | null;
  usuario: UsuarioAuditoria | null;
}

export default function AuditoriaPage() {
  const [auditorias, setAuditorias] = useState<AuditoriaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [selectedDetalle, setSelectedDetalle] = useState<any | null>(null);

  const fetchAuditoria = async (currentPage: number) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/admin/auditoria?page=${currentPage}&limit=20`);
      if (!res.ok) {
        throw new Error('Error al cargar los registros de auditoría');
      }
      const data = await res.json();
      setAuditorias(data.auditorias || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || 0) / 20) || 1);
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditoria(page);
  }, [page]);

  const auditoriasFiltradas = auditorias.filter((item) => {
    const q = busqueda.toLowerCase();
    return (
      item.accion.toLowerCase().includes(q) ||
      item.entidad.toLowerCase().includes(q) ||
      (item.usuario?.nombre && item.usuario.nombre.toLowerCase().includes(q)) ||
      (item.usuario?.cedula && item.usuario.cedula.includes(q))
    );
  });

  const formatearFecha = (fechaStr: string) => {
    try {
      const fecha = new Date(fechaStr);
      return fecha.toLocaleString('es-PY', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return fechaStr;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Registro de Auditoría
          </h1>
          <p className="text-sm text-slate-500">
            Trazabilidad y registro cronológico de eventos de seguridad y acciones del sistema.
          </p>
        </div>
        <div className="w-full md:w-72">
          <Input
            type="text"
            placeholder="Buscar por acción, entidad o usuario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Cargando registros...</div>
        ) : auditoriasFiltradas.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No se encontraron eventos registrados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-700">
                <tr>
                  <th className="px-4 py-3">Fecha y Hora</th>
                  <th className="px-4 py-3">Acción</th>
                  <th className="px-4 py-3">Entidad</th>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Dirección IP</th>
                  <th className="px-4 py-3 text-right">Detalles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {auditoriasFiltradas.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                      {formatearFecha(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {item.accion}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-mono text-xs">
                      {item.entidad} {item.entidadId ? `(#${item.entidadId.slice(0, 8)})` : ''}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.usuario ? (
                        <div>
                          <div className="font-medium text-slate-900">{item.usuario.nombre}</div>
                          <div className="text-xs text-slate-500">CI: {item.usuario.cedula}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Sistema / Anónimo</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {item.ip || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.detalles ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedDetalle(item.detalles)}
                        >
                          Ver JSON
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
          >
            Anterior
          </Button>
          <span className="text-xs text-slate-600">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || loading}
          >
            Siguiente
          </Button>
        </div>
      </div>

      {selectedDetalle && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-semibold text-slate-900">Detalles del Evento</h3>
              <button
                onClick={() => setSelectedDetalle(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-100 p-4 rounded-md text-xs font-mono overflow-x-auto max-h-96">
              {JSON.stringify(selectedDetalle, null, 2)}
            </pre>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setSelectedDetalle(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
