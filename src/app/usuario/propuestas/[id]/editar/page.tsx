'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArticuladoEditor } from '@/components/propuesta/articulado-editor';
import { VistaPreviaModal } from '@/components/propuesta/vista-previa-modal';

interface Articulo {
  articulo: number;
  texto: string;
}

interface Categoria {
  id: string;
  nombre: string;
}

interface Propuesta {
  id: string;
  titulo: string;
  resumen: string;
  camaraOrigen: 'SENADORES' | 'DIPUTADOS';
  estado: 'BORRADOR' | 'PENDIENTE' | 'EN_REVISION' | 'APROBADA' | 'RECHAZADA' | 'OBSERVADA';
  categoriaId: string;
  categoria?: Categoria;
  articulado: Articulo[];
}

export default function EditarPropuestaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [modalVistaPrevia, setModalVistaPrevia] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [resumen, setResumen] = useState('');
  const [camaraOrigen, setCamaraOrigen] = useState<'SENADORES' | 'DIPUTADOS'>('SENADORES');
  const [categoriaId, setCategoriaId] = useState('');
  const [articulado, setArticulado] = useState<Articulo[]>([
    { articulo: 1, texto: '' },
  ]);
  const [estadoPropuesta, setEstadoPropuesta] = useState<string>('');

  useEffect(() => {
    async function cargarDatos() {
      try {
        setLoading(true);

        const resCat = await fetch('/api/admin/categorias');
        if (resCat.ok) {
          const cats = await resCat.json();
          setCategorias(cats);
        }

        const resProp = await fetch(`/api/propuestas/${id}`);
        if (!resProp.ok) {
          throw new Error('No se pudo obtener la propuesta de ley');
        }

        const data: Propuesta = await resProp.json();
        setEstadoPropuesta(data.estado);

        if (data.estado !== 'BORRADOR' && data.estado !== 'OBSERVADA') {
          setError('Solo se pueden editar propuestas en estado Borrador u Observada.');
          setLoading(false);
          return;
        }

        setTitulo(data.titulo || '');
        setResumen(data.resumen || '');
        setCamaraOrigen(data.camaraOrigen || 'SENADORES');
        setCategoriaId(data.categoriaId || '');

        let parsedArticulado: Articulo[] = [];
        if (typeof data.articulado === 'string') {
          try {
            parsedArticulado = JSON.parse(data.articulado);
          } catch {
            parsedArticulado = [];
          }
        } else if (Array.isArray(data.articulado)) {
          parsedArticulado = data.articulado;
        }

        if (parsedArticulado.length > 0) {
          setArticulado(parsedArticulado);
        }
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      cargarDatos();
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !resumen.trim() || !categoriaId) {
      setError('Por favor, complete todos los campos obligatorios.');
      return;
    }

    const articulosValidos = articulado.filter((a) => a.texto.trim() !== '');
    if (articulosValidos.length === 0) {
      setError('Debe incluir al menos un artículo en la propuesta.');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        titulo,
        resumen,
        camaraOrigen,
        categoriaId,
        articulado: articulosValidos,
      };

      const res = await fetch(`/api/propuestas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al guardar los cambios de la propuesta');
      }

      router.push(`/usuario/propuestas/${id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error al guardar la propuesta');
    } finally {
      setSaving(false);
    }
  };

  const categoriaSeleccionada = categorias.find((c) => c.id === categoriaId);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-slate-600 animate-pulse">Cargando propuesta para edición...</div>
      </div>
    );
  }

  if (error && estadoPropuesta !== 'BORRADOR' && estadoPropuesta !== 'OBSERVADA') {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">
          <p className="font-semibold">{error}</p>
        </div>
        <Link href={`/usuario/propuestas/${id}`}>
          <Button variant="outline">Volver a la Propuesta</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Editar Propuesta de Ley</h1>
          <p className="text-sm text-slate-600">
            Modifique los campos de su proyecto de ley antes de volver a enviarlo a revisión.
          </p>
        </div>
        <Link href={`/usuario/propuestas/${id}`}>
          <Button variant="outline" size="sm">
            Cancelar
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-800">Información General</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Título de la Propuesta *
            </label>
            <Input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Ley de Promoción de Energías Renovables"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Resumen Explicativo / Justificación *
            </label>
            <Textarea
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              rows={4}
              placeholder="Describa el objetivo y fundamento principal de la ley..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cámara de Origen *
              </label>
              <select
                value={camaraOrigen}
                onChange={(e) => setCamaraOrigen(e.target.value as 'SENADORES' | 'DIPUTADOS')}
                className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                required
              >
                <option value="SENADORES">Cámara de Senadores</option>
                <option value="DIPUTADOS">Cámara de Diputados</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Categoría Temática *
              </label>
              <select
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                required
              >
                <option value="">-- Seleccionar categoría --</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-800">Articulado Normativo</h2>
          <p className="text-xs text-slate-500">
            Redacte y ordene los artículos correspondientes a la ley.
          </p>

          <ArticuladoEditor
            value={articulado}
            onChange={setArticulado}
          />
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setModalVistaPrevia(true)}
          >
            Vista Previa
          </Button>
          <Button
            type="submit"
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </div>
      </form>

      <VistaPreviaModal
        isOpen={modalVistaPrevia}
        onClose={() => setModalVistaPrevia(false)}
        propuesta={{
          titulo,
          resumen,
          camaraOrigen,
          categoriaNombre: categoriaSeleccionada?.nombre || 'Sin categoría',
          articulado,
        }}
      />
    </div>
  );
}
