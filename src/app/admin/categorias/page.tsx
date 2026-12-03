'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string | null;
  createdAt: string;
  _count?: {
    propuestas: number;
  };
}

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [nombre, setNombre] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const cargarCategorias = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/categorias');
      if (!res.ok) {
        throw new Error('Error al cargar las categorías');
      }
      const data = await res.json();
      setCategorias(Array.isArray(data) ? data : data.categorias || []);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al obtener datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  const handleEdit = (cat: Categoria) => {
    setEditingId(cat.id);
    setNombre(cat.nombre);
    setDescripcion(cat.descripcion || '');
    setFormMessage(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setNombre('');
    setDescripcion('');
    setFormMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setFormMessage({ type: 'error', text: 'El nombre de la categoría es obligatorio' });
      return;
    }

    try {
      setIsSubmitting(true);
      setFormMessage(null);

      const payload = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
      };

      let res: Response;
      if (editingId) {
        res = await fetch('/api/admin/categorias', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingId, ...payload }),
        });
      } else {
        res = await fetch('/api/admin/categorias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al guardar la categoría');
      }

      setFormMessage({
        type: 'success',
        text: editingId ? 'Categoría actualizada correctamente.' : 'Categoría creada con éxito.',
      });

      handleCancel();
      await cargarCategorias();
    } catch (err: any) {
      setFormMessage({ type: 'error', text: err.message || 'Error en la operación' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">ABM de Categorías</h1>
          <p className="text-sm text-slate-600">
            Gestión y clasificación temática para las propuestas y catálogo parlamentario.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-800">
            {editingId ? 'Editar Categoría' : 'Nueva Categoría'}
          </h2>

          {formMessage && (
            <div
              className={`p-3 rounded-md text-sm ${
                formMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {formMessage.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-slate-700 mb-1">
                Nombre *
              </label>
              <Input
                id="nombre"
                type="text"
                placeholder="Ej: Derecho Civil"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="descripcion" className="block text-sm font-medium text-slate-700 mb-1">
                Descripción
              </label>
              <Textarea
                id="descripcion"
                placeholder="Descripción del área temática..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear Categoría'}
              </Button>

              {editingId && (
                <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <h2 className="text-md font-semibold text-slate-800">Categorías Registradas</h2>
            <span className="text-xs text-slate-500">{categorias.length} registrada(s)</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">Cargando categorías...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-600 font-medium">{error}</div>
          ) : categorias.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No hay categorías registradas.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/50 text-slate-600 font-medium">
                    <th className="py-3 px-4">Nombre</th>
                    <th className="py-3 px-4">Descripción</th>
                    <th className="py-3 px-4 text-center">Propuestas</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {categorias.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{cat.nombre}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                        {cat.descripcion || <span className="text-slate-400 italic">Sin descripción</span>}
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-slate-700">
                        {cat._count?.propuestas ?? 0}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(cat)}
                          className="h-8 px-3 text-xs"
                        >
                          Editar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
