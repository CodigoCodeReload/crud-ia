: font-medium rounded hover:bg-red-700 disabled:opacity-50"
                >
                  Confirmar Rechazo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
```

Wait, let's double check if there are any typos or syntax errors in this React component!
In the Modal Rechazar buttons:
`<div className="flex justify-end gap-2: font-medium rounded hover:bg-red-700 disabled:opacity-50">`
Wait! Look at `gap-2: font-medium`. That's a typo in my draft!
Let's fix it:
`<div className="flex justify-end gap-2 pt-2">`
`<button type="button" onClick={() => setModalRechazar(false)} className="px-4 py-2 border border-slate-300 text-slate-700 text-sm rounded hover:bg-slate-50">Cancelar</button>`
`<button type="submit" disabled={accionLoading} className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700 disabled:opacity-50">Confirmar Rechazo</button>`
`</div>`

Let's review the code thoroughly to ensure no typos or syntax errors exist anywhere.

Let's
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import EstadoBadge from '@/components/propuesta/estado-badge';
import HistorialTimeline from '@/components/propuesta/historial-timeline';

interface Articulo {
  articulo: number;
  texto: string;
}

interface Propuesta {
  id: string;
  titulo: string;
  resumen: string;
  articulado: Articulo[] | any;
  camaraOrigen: string;
  estado: string;
  numeroLey?: number | null;
  anioLey?: number | null;
  archivoPdfUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  categoria: {
    id: string;
    nombre: string;
  };
  usuario: {
    id: string;
    nombre: string;
    email: string;
    cedula: string;
  };
  historiales?: any[];
}

export default function RevisarPropuestaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [propuesta, setPropuesta] = useState<Propuesta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accionLoading, setAccionLoading] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  // Modales state
  const [modalAprobar, setModalAprobar] = useState(false);
  const [modalObservar, setModalObservar] = useState(false);
  const [modalRechazar, setModalRechazar] = useState(false);

  // Form states
  const [numeroLey, setNumeroLey] = useState<string>('');
  const [anioLey, setAnioLey] = useState<number>(new Date().getFullYear());
  const [comentarioObservacion, setComentarioObservacion] = useState('');
  const [comentarioRechazo, setComentarioRechazo] = useState('');

  const cargarPropuesta = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/propuestas/${id}`);
      if (!res.ok) {
        throw new Error('Error al cargar la propuesta');
      }
      const data = await res.json();
      setPropuesta(data);
      if (data.numeroLey) setNumeroLey(String(data.numeroLey));
      if (data.anioLey) setAnioLey(data.anioLey);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      cargarPropuesta();
    }
  }, [id]);

  const iniciarRevision = async () => {
    try {
      setAccionLoading(true);
      const res = await fetch(`/api/propuestas/${id}/revisar`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'No se pudo pasar a En Revisión');
      }
      setMensajeExito('Propuesta marcada como En Revisión.');
      await cargarPropuesta();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAccionLoading(false);
    }
  };

  const handleAprobar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAccionLoading(true);
      const res = await fetch(`/api/propuestas/${id}/aprobar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numeroLey: numeroLey ? parseInt(numeroLey, 10) : undefined,
          anioLey: Number(anioLey),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al aprobar la propuesta');
      }
      setModalAprobar(false);
      setMensajeExito(`¡Propuesta aprobada con éxito como Ley N° ${data.numeroLey}/${data.anioLey}!`);
      await cargarPropuesta();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAccionLoading(false);
    }
  };

  const handleObservar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comentarioObservacion.trim()) {
      alert('Debe ingresar un comentario para la observación.');
      return;
    }
    try {
      setAccionLoading(true);
      const res = await fetch(`/api/propuestas/${id}/observar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comentario: comentarioObservacion }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al observar la propuesta');
      }
      setModalObservar(false);
      setComentarioObservacion('');
      setMensajeExito('Propuesta observada correctamente.');
      await cargarPropuesta();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAccionLoading(false);
    }
  };

  const handleRechazar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comentarioRechazo.trim()) {
      alert('Debe ingresar un comentario con el motivo del rechazo.');
      return;
    }
    try {
      setAccionLoading(true);
      const res = await fetch(`/api/propuestas/${id}/rechazar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comentario: comentarioRechazo }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al rechazar la propuesta');
      }
      setModalRechazar(false);
      setComentarioRechazo('');
      setMensajeExito('Propuesta rechazada.');
      await cargarPropuesta();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAccionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Cargando detalles de la propuesta...
      </div>
    );
  }

  if (error || !propuesta) {
    return (
      <div className="p-6 text-center text-red-600">
        <p className="font-semibold">{error || 'No se encontró la propuesta'}</p>
        <Link href="/admin/revision" className="mt-4 inline-block text-slate-600 underline">
          Volver a la bandeja de revisión
        </Link>
      </div>
    );
  }

  const articulos: Articulo[] = Array.isArray(propuesta.articulado)
    ? propuesta.articulado
    : typeof propuesta.articulado === 'string'
    ? JSON.parse(propuesta.
articulado as string)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Link href="/admin/revision" className="text-sm text-slate-500 hover:text-slate-700 font-medium">
            &larr; Volver a la bandeja
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 mt-1">{propuesta.titulo}</h1>
          <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
            <span>Cámara: {propuesta.camaraOrigen}</span>
            <span>&bull;</span>
            <span>Categoría: {propuesta.categoria?.nombre || 'Sin categoría'}</span>
            <span>&bull;</span>
            <span>Autor: {propuesta.usuario?.nombre} ({propuesta.usuario?.cedula})</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <EstadoBadge estado={propuesta.estado} />
          {propuesta.estado === 'PENDIENTE' && (
            <Button onClick={iniciarRevision} disabled={accionLoading}>
              {accionLoading ? 'Procesando...' : 'Iniciar Revisión'}
            </Button>
          )}
        </div>
      </div>

      {mensajeExito && (
        <div className="p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">
          {mensajeExito}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Resumen Ejecutivo</h2>
            <p className="text-slate-700 whitespace-pre-wrap">{propuesta.resumen}</p>
          </div>

          <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Articulado de la Propuesta</h2>
            {articulos.length === 0 ? (
              <p className="text-slate-500 italic">No se definió el articulado.</p>
            ) : (
              <div className="space-y-4">
                {articulos.map((art) => (
                  <div key={art.articulo} className="p-4 bg-slate-50 rounded-md border border-slate-200">
                    <span className="font-bold text-slate-800 block mb-1">
                      Artículo {art.articulo}.
                    </span>
                    <p className="text-slate-700 whitespace-pre-wrap">{art.texto}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {propuesta.estado === 'EN_REVISION' && (
            <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Acciones de Decisión</h2>
              <p className="text-sm text-slate-600">
                Como evaluador, puede aprobar la propuesta para su publicación como Ley, solicitar observaciones o rechazarla.
              </p>
              <div className="flex flex-col gap-3">
                <Button variant="default" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => setModalAprobar(true)}>
                  Aprobar y Asignar Nº Ley
                </Button>
                <Button variant="secondary" className="w-full bg-amber-600 text-white hover:bg-amber-700" onClick={() => setModalObservar(true)}>
                  Observar Propuesta
                </Button>
                <Button variant="danger" className="w-full" onClick={() => setModalRechazar(true)}>
                  Rechazar Propuesta
                </Button>
              </div>
            </div>
          )}

          <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Historial de Revisiones</h2>
            {propuesta.historiales && propuesta.historiales.length > 0 ? (
              <HistorialTimeline historiales={propuesta.historiales} />
            ) : (
              <p className="text-sm text-slate-500">Sin historial registrado.</p>
            )}
          </div>
        </div>
      </div>

      {/* Modal Aprobar */}
      <Dialog open={modalAprobar} onClose={() => setModalAprobar(false)} title="Aprobar Propuesta de Ley">
        <form onSubmit={handleAprobar} className="space-y-4">
          <p className="text-sm text-slate-600">
            Asigne la numeración oficial para promulgar esta propuesta como ley aprobada.
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700">Número de Ley</label>
            <Input
              type="number"
              required
              min="1"
              value={numeroLey}
              onChange={(e) => setNumeroLey(e.target.value)}
              placeholder="Ej. 7123"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Año de Ley</label>
            <Input
              type="number"
              required
              min="1900"
              max="2100"
              value={anioLey}
              onChange={(e) => setAnioLey(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalAprobar(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={accionLoading} className="bg-emerald-600 hover:bg-emerald-700">
              {accionLoading ? 'Aprobando...' : 'Confirmar Aprobación'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Observar */}
      <Dialog open={modalObservar} onClose={() => setModalObservar(false)} title="Observar Propuesta">
        <form onSubmit={handleObservar} className="space-y-4">
          <p className="text-sm text-slate-600">
            Indique los puntos a corregir o complementar por parte del usuario autor.
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700">Comentario u Observaciones *</label>
            <Textarea
              required
              rows={4}
              value={comentarioObservacion}
              onChange={(e) => setComentarioObservacion(e.target.value)}
              placeholder="Escriba las observaciones detalladas..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalObservar(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={accionLoading} className="bg-amber-600 hover:bg-amber-700 text-white">
              {accionLoading ? 'Enviando...' : 'Enviar Observación'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Rechazar */}
      <Dialog open={modalRechazar} onClose={() => setModalRechazar(false)} title="Rechazar Propuesta">
        <form onSubmit={handleRechazar} className="space-y-4">
          <p className="text-sm text-slate-600">
            Explique el motivo de rechazo definitivo de esta propuesta.
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700">Motivo de Rechazo *</label>
            <Textarea
              required
              rows={4}
              value={comentarioRechazo}
              onChange={(e) => setComentarioRechazo(e.target.value)}
              placeholder="Motivo del rechazo..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalRechazar(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={accionLoading}>
              {accionLoading ? 'Rechazando...' : 'Confirmar Rechazo'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
