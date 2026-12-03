'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArticuladoEditor } from '@/components/propuesta/articulado-editor';
import { VistaPreviaModal } from '@/components/propuesta/vista-previa-modal';

interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string | null;
}

interface Articulo {
  articulo: number;
  texto: string;
}

export default function NuevaPropuestaPage() {
  const router = useRouter();
  const [titulo, setTitulo] = useState('');
  const [resumen, setResumen] = useState('');
  const [camaraOrigen, setCamaraOrigen] = useState<'SENADORES' | 'DIPUTADOS'>('SENADORES');
  const [categoriaId, setCategoriaId] = useState('');
  const [articulado, setArticulado] = useState<Articulo[]>([
    { articulo: 1, texto: '' },
  ]);

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingCategorias, setFetchingCategorias] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    async function cargarCategorias() {
      try {
        const res = await fetch('/api/admin/categorias');
        if (res.ok) {
          const data = await res.json();
          setCategorias(data);
          if (data.length > 0) {
            setCategoriaId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Error al cargar categorías:', err);
      } finally {
        setFetchingCategorias(false);
      }
    }
    cargarCategorias();
  }, []);

  const handleSubmit = async (e: React.FormEvent, enviarDirecto: boolean = false) => {
    e.preventDefault();
    setError(null);

    if (!titulo.trim()) {
      setError('El título es obligatorio.');
      return;
    }
    if (!resumen.trim()) {
      setError('El resumen es obligatorio.');
      return;
    }
    if (!categoriaId) {
      setError('Debe seleccionar una categoría.');
      return;
    }
    if (articulado.length === 0 || articulado.some((art) => !art.texto.trim())) {
      setError('Todos los artículos del articulado deben contener texto.');
      return;
    }

    setLoading(true);

    try {
      const bodyData = {
        titulo,
        resumen,
        camaraOrigen,
        categoriaId,
        articulado,
      };

      const res = await fetch('/api/propuestas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ocurrió un error al guardar la propuesta.');
      }

      if (enviarDirecto && data.id) {
        const enviarRes = await fetch(`/api/propuestas/${data.id}/enviar`, {
          method: 'POST',
        });
        if (!enviarRes.ok) {
          const enviarData = await enviarRes.json();
          throw new Error(enviarData.error || 'La propuesta se guardó como borrador pero falló el envío.');
        }
      }

      router.push('/usuario/propuestas');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error inesperado al guardar la propuesta.');
    } finally {
      setLoading(false);
    }
  };

  const categoriaSeleccionada = categorias.find((c) => c.id === categoriaId);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Nueva Propuesta de Ley</h1>
          <p className="text-sm text-slate-600">
            Redacte y configure el articulado de su proyecto de ley en borrador.
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push('/usuario/propuestas')}>
          Cancelar
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Información General</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Título del Proyecto de Ley <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Ley que establece la gratuidad en aranceles de educación superior"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cámara de Origen <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-500"
                value={camaraOrigen}
                onChange={(e) => setCamaraOrigen(e.target.value as 'SENADORES' | 'DIPUTADOS')}
              >
                <option value="SENADORES">Cámara de Senadores</option>
                <option value="DIPUTADOS">Cámara de Diputados</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Categoría Temática <span className="text-red-500">*</span>
              </label>
              {fetchingCategorias ? (
                <p className="text-xs text-slate-500 py-2">Cargando categorías...</p>
              ) : (
                <select
                  className="w-full px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-500"
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value)}
                  required
                >
                  <option value="" disabled>Seleccione una categoría</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Resumen / Exposición de Motivos <span className="text-red-500">*</span>
            </label>
            <Textarea
              rows={4}
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              placeholder="Describa la fundamentación, objetivos y justificación de esta propuesta de ley..."
              required
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-2">Articulado Normativo</h2>
          <ArticuladoEditor articulos={articulado} onChange={setArticulado} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setPreviewOpen(true)}
            disabled={loading}
          >
            Vista Previa del Proyecto
          </Button>

          <div className="flex items-center gap-3">
            <Button
              type="submit"
              variant="outline"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar Borrador'}
            </Button>

            <Button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Guardar y Enviar a Revisión'}
            </Button>
          </div>
        </div>
      </form>

      <VistaPreviaModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        propuesta={{
          titulo: titulo || 'Sin título especificado',
          resumen: resumen || 'Sin resumen especificado',
          camaraOrigen,
          categoria: categoriaSeleccionada ? { nombre: categoriaSeleccionada.nombre } : undefined,
          articulado,
          estado: 'BORRADOR',
        }}
      />
    </div>
  );
}
