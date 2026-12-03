'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EstadoBadge } from '@/components/propuesta/estado-badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';

interface PropuestaItem {
  id: string;
  titulo: string;
  resumen: string;
  camaraOrigen: 'SENADORES' | 'DIPUTADOS';
  estado: 'BORRADOR' | 'PENDIENTE' | 'EN_REVISION' | 'APROBADA' | 'RECHAZADA' | 'OBSERVADA';
  numeroLey?: number | null;
  anioLey?: number | null;
  createdAt: string;
  updatedAt: string;
  categoria?: {
    id: string;
    nombre: string;
  };
}

export default function MisPropuestasPage() {
  const router = useRouter();
  const [propuestas, setPropuestas] = useState<PropuestaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState<string>('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('TODOS');
  const [enviandoId, setEnviandoId] = useState<string | null>(null);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  const cargarPropuestas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/propuestas');
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/auth/login');
          return;
        }
        throw new Error('Error al obtener la lista de propuestas');
      }
      const data = await res.json();
      setPropuestas(Array.isArray(data) ? data : data.propuestas || []);
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    cargarPropuestas();
  }, [cargarPropuestas]);

  const handleEnviar = async (id: string) => {
    if (!confirm('¿Está seguro de enviar esta propuesta a revisión oficial? No podrá editarla mientras esté en revisión.')) {
      return;
    }
    try {
      setEnviandoId(id);
      const res = await fetch(`/api/propuestas/${id}/enviar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Error al enviar propuesta');
      }
      await cargarPropuestas();
    } catch (err: any) {
      alert(err.message || 'Ocurrió un error al enviar la propuesta.');
    } finally {
      setEnviandoId(null);
    }
  };

  const handleEliminar = async (id: string) => {
    if (!confirm('¿Está seguro de que desea eliminar esta propuesta borrador? Esta acción no se puede deshacer.')) {
      return;
    }
    try {
      setEliminandoId(id);
      const res = await fetch(`/api/propuestas/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Error al eliminar la propuesta');
      }
      await cargarPropuestas();
    } catch (err: any) {
      alert(err.message || 'Ocurrió un error al eliminar la propuesta.');
    } finally {
      setEliminandoId(null);
    }
  };

  const propuestasFiltradas = propuestas.filter((p) => {
    const coincideEstado = estadoFiltro === 'TODOS' || p.estado === estadoFiltro;
    const q = busqueda.toLowerCase().trim();
    const coincideTexto =
      !q ||
      p.titulo.toLowerCase().includes(q) ||
      p.resumen.toLowerCase().includes(q) ||
      (p.categoria?.nombre && p.categoria.nombre.toLowerCase().includes(q));
    return coincideEstado && coincideTexto;
  });

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('es-PY', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mis Propuestas de Ley</h1>
          <p className="text-sm text-slate-600">
            Gestione, redacte y envíe sus iniciativas parlamentarias para revisión oficial.
          </p>
        </div>
        <Link href="/usuario/propuestas/nueva">
          <Button className="w-full sm:w-auto">
            + Nueva Propuesta
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Buscar por título, resumen o categoría..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-semibold uppercase text-slate-500 whitespace-nowrap">Estado:</span>
          {['TODOS', 'BORRADOR', 'PENDIENTE', 'EN_REVISION', 'OBSERVADA', 'APROBADA', 'RECHAZADA'].map((st) => (
            <button
              key={st}
              onClick={() => setEstadoFiltro(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                estadoFiltro === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st === 'TODOS' ? 'Todos' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 text-sm text-red-800 bg-red-50 rounded-lg border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
          <span className="ml-3 text-sm text-slate-600">Cargando propuestas...</span>
        </div>
      ) : propuestasFiltradas.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200 p-6">
          <p className="text-slate-500 text-base mb-4">
            {busqueda || estadoFiltro !== 'TODOS'
              ? 'No se encontraron propuestas con los filtros seleccionados.'
              : 'Aún no ha creado ninguna propuesta de ley.'}
          </p>
          {!busqueda && estadoFiltro === 'TODOS' && (
            <Link href="/usuario/propuestas/nueva">
              <Button>Crear mi primera propuesta</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título / Resumen</TableHead>
                <TableHead>Cámara</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {propuestasFiltradas.map((propuesta) => (
                <TableRow key={propuesta.id}>
                  <TableCell className="max-w-xs md:max-w-sm">
                    <div className="font-semibold text-slate-900 line-clamp-1">{propuesta.titulo}</div>
                    <div className="text-xs text-slate-500 line-clamp-2 mt-0.5">{propuesta.resumen}</div>
                    {propuesta.numeroLey && propuesta.anioLey && (
                      <div className="mt-1 text-xs font-bold text-emerald-700">
                        Ley N° {propuesta.numeroLey} / {propuesta.anioLey}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-slate-700">
                    {propuesta.camaraOrigen === 'SENADORES' ? 'Senadores' : 'Diputados'}
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">
                    {propuesta.categoria?.nombre || 'Sin categoría'}
                  </TableCell>
                  <TableCell>
                    <EstadoBadge estado={propuesta.estado} />
                  </TableCell>
                  <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(propuesta.createdAt)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap space-x-2">
                    <Link href={`/usuario/propuestas/${propuesta.id}`}>
                      <Button variant="outline" size="sm">
                        Ver
                      </Button>
                    </Link>

                    {(propuesta.estado === 'BORRADOR' || propuesta.estado === 'OBSERVADA') && (
                      <>
                        <Link href={`/usuario/propuestas/${propuesta.id}/editar`}>
                          <Button variant="outline" size="sm">
                            Editar
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          onClick={() => handleEnviar(propuesta.id)}
                          disabled={enviandoId === propuesta.id}
                        >
                          {enviandoId === propuesta.id ? 'Enviando...' : 'Enviar'}
                        </Button>
                      </>
                    )}

                    {propuesta.estado === 'BORRADOR' && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleEliminar(propuesta.id)}
                        disabled={eliminandoId === propuesta.id}
                      >
                        {eliminandoId === propuesta.id ? 'Eliminando...' : 'Eliminar'}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
