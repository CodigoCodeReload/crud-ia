'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { EstadoBadge } from '@/components/propuesta/estado-badge';
import { HistorialTimeline } from '@/components/propuesta/historial-timeline';
import { VistaPreviaModal } from '@/components/propuesta/vista-previa-modal';
import { Button } from '@/components/ui/button';

interface Articulo {
  articulo: number;
  texto: string;
}

interface HistorialItem {
  id: string;
  estadoAnterior?: string | null;
  estadoNuevo: string;
  comentario?: string | null;
  createdAt: string;
  usuario?: {
    nombre: string;
  };
}

interface Propuesta {
  id: string;
  titulo: string;
  resumen: string;
  articulado: Articulo[] | any;
  camaraOrigen: 'SENADORES' | 'DIPUTADOS';
  estado: 'BORRADOR' | 'PENDIENTE' | 'EN_REVISION' | 'APROBADA' | 'RECHAZADA' | 'OBSERVADA';
  numeroLey?: number | null;
  anioLey?: number | null;
  archivoPdfUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  categoria?: {
    id: string;
    nombre: string;
  };
  historiales?: HistorialItem[];
}

export default function DetallePropuestaPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [propuesta, setPropuesta] = useState<Propuesta | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [modalVistaPreviaAbierto, setModalVistaPreviaAbierto] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const cargarPropuesta = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      const res = await fetch(`/api/propuestas/${params.id}`);

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error('La propuesta de ley no existe o no se encontró.');
        }
        throw new Error('Error al cargar la información de la propuesta.');
      }

      const data = await res.json();
      setPropuesta(data);
    } catch (err: any) {
      setError(err.message || 'Error desconocido al cargar la propuesta.');
    } finally {
      setCargando(false);
    }
  }, [params.id]);

  useEffect(() => {
    cargarPropuesta();
  }, [cargarPropuesta]);

  const handleEnviarPropuesta = async () => {
    if (!propuesta) return;
    const confirmacion = window.confirm(
      '¿Está seguro de enviar esta propuesta a revisión oficial? Una vez enviada, no podrá editarla hasta que sea evaluada.'
    );
    if (!confirmacion) return;

    try {
      setEnviando(true);
      setError(null);
      const res = await fetch(`/api/propuestas/${propuesta.id}/enviar`, {
        method: 'POST',
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al enviar la propuesta.');
      }

      setMensajeExito('Propuesta enviada exitosamente para revisión.');
      await cargarPropuesta();
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al intentar enviar la propuesta.');
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div>
        <p className="text-slate-600 text-sm">Cargando propuesta de ley...</p>
      </div>
    );
  }

  if (error && !propuesta) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-lg max-w-2xl mx-auto my-8">
        <h2 className="text-lg font-bold mb-2">Error al cargar</h2>
        <p className="mb-4 text-sm">{error}</p>
        <Link href="/usuario/propuestas">
          <Button variant="outline">Volver a mis propuestas</Button>
        </Link>
      </div>
    );
  }

  if (!propuesta) return null;

  const articulos: Articulo[] = Array.isArray(propuesta.articulado) ? propuesta.articulado : [];
  const esEditable = propuesta.estado === 'BORRADOR' || propuesta.estado === 'OBSERVADA';

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Encabezado y Acciones */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <EstadoBadge estado={propuesta.estado} />
              <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Cámara de {propuesta.camaraOrigen === 'SENADORES' ? 'Senadores' : 'Diputados'}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">{propuesta.titulo}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/usuario/propuestas">
              <Button variant="outline" size="sm">
                Volver
              </Button>
            </Link>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setModalVistaPreviaAbierto(true)}
            >
              Vista Previa
            </Button>

            {esEditable && (
              <>
                <Link href={`/usuario/propuestas/${propuesta.id}/editar`}>
                  <Button variant="outline" size="sm">
                    Editar
                  </Button>
                </Link>

                <Button
                  variant="default"
                  size="sm"
                  onClick={handleEnviarPropuesta}
                  disabled={enviando}
                >
                  {enviando ? 'Enviando...' : 'Enviar a Revisión'}
                </Button>
              </>
            )}
          </div>
        </div>

        {mensajeExito && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-md text-sm">
            {mensajeExito}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600 bg-slate-50 p-4 rounded-lg">
          <div>
            <span className="font-semibold block text-slate-700">Categoría:</span>
            {propuesta.categoria?.nombre || 'Sin categoría'}
          </div>
          <div>
            <span className="font-semibold block text-slate-700">Fecha de Creación:</span>
            {new Date(propuesta.createdAt).toLocaleDateString('es-PY', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </div>
          <div>
            <span className="font-semibold block text-slate-700">Ley Oficial N°:</span>
            {propuesta.numeroLey && propuesta.anioLey
              ? `Ley N° ${propuesta.numeroLey} / ${propuesta.anioLey}`
              : 'Pendiente de aprobación'}
          </div>
        </div>
      </div>

      {/* Contenido Principal: Resumen y Articulado */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Resumen */}
          <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Resumen / Exposicion de Motivos
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {propuesta.resumen}
            </p>
          </section>

          {/* Articulado */}
          <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Articulado del Proyecto de Ley
            </h2>
            {articulos.length === 0 ? (
              <p className="text-slate-500 italic text-sm">
                No se han registrado artículos para esta propuesta.
              </p>
            ) : (
              <div className="space-y-4">
                {articulos.map((art) => (
                  <div key={art.articulo} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <span className="font-bold text-slate-900 text-sm block mb-1">
                      Artículo {art.articulo}°
                    </span>
                    <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-line">
                      {art.texto}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Panel Lateral: Historial de Cambios */}
        <div className="space-y-6">
          <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Historial de Estados
            </h2>
            <HistorialTimeline historial={propuesta.historiales || []} />
          </section>
        </div>
      </div>

      {/* Modal de Vista Previa */}
      <VistaPreviaModal
        open={modalVistaPreviaAbierto}
        onOpenChange={setModalVistaPreviaAbierto}
        propuesta={propuesta}
      />
    </div>
  );
}
