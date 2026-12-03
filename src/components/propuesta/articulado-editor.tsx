'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export interface ArticuloItem {
  articulo: number;
  texto: string;
}

interface ArticuladoEditorProps {
  value: ArticuloItem[];
  onChange: (value: ArticuloItem[]) => void;
  disabled?: boolean;
}

export function ArticuladoEditor({
  value = [],
  onChange,
  disabled = false,
}: ArticuladoEditorProps) {
  const handleAdd = () => {
    const nextArt = value.length + 1;
    onChange([...value, { articulo: nextArt, texto: '' }]);
  };

  const handleChangeText = (index: number, texto: string) => {
    const updated = value.map((item, i) =>
      i === index ? { ...item, texto } : item
    );
    onChange(updated);
  };

  const handleDelete = (index: number) => {
    const filtered = value.filter((_, i) => i !== index);
    const reindexed = filtered.map((item, i) => ({
      ...item,
      articulo: i + 1,
    }));
    onChange(reindexed);
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const items = [...value];
    const temp = items[index];
    items[index] = items[index - 1];
    items[index - 1] = temp;
    const reindexed = items.map((item, i) => ({ ...item, articulo: i + 1 }));
    onChange(reindexed);
  };

  const handleMoveDown = (index: number) => {
    if (index >= value.length - 1) return;
    const items = [...value];
    const temp = items[index];
    items[index] = items[index + 1];
    items[index + 1] = temp;
    const reindexed = items.map((item, i) => ({ ...item, articulo: i + 1 }));
    onChange(reindexed);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-medium text-slate-900">Articulado</h3>
          <p className="text-xs text-slate-500">
            Redacte cada uno de los artículos que componen la propuesta normativa.
          </p>
        </div>
        <Button
          type="button"
          onClick={handleAdd}
          disabled={disabled}
          variant="outline"
          size="sm"
        >
          + Agregar Artículo
        </Button>
      </div>

      {value.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No hay artículos redactados. Haga clic en "+ Agregar Artículo" para comenzar.
        </div>
      ) : (
        <div className="space-y-3">
          {value.map((item, index) => (
            <div
              key={index}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Artículo {index + 1}°
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled || index === 0}
                    onClick={() => handleMoveUp(index)}
                    title="Mover arriba"
                    className="h-8 w-8 p-0"
                  >
                    ↑
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled || index === value.length - 1}
                    onClick={() => handleMoveDown(index)}
                    title="Mover abajo"
                    className="h-8 w-8 p-0"
                  >
                    ↓
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={disabled}
                    onClick={() => handleDelete(index)}
                    title="Eliminar artículo"
                    className="h-8 px-2 text-xs"
                  >
                    Eliminar
                  </Button>
                </div>
              </div>

              <Textarea
                value={item.texto}
                onChange={(e) => handleChangeText(index, e.target.value)}
                placeholder={`Redacte el contenido del Artículo ${index + 1}°...`}
                disabled={disabled}
                rows={3}
                className="w-full text-sm"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
