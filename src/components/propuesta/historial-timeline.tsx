'use client';

import React from 'react';
import { EstadoBadge } from './estado-badge';

export interface HistorialItem {
  id: string;
  estadoAnterior?: string | null;
  estadoNuevo: string;
  comentario?: string | null;
  createdAt: string | Date;
  usuario?: {
    nombre: string;
    email?: string;
    rol?: string;
  } | null;
}

interface HistorialTimelineProps {
  historial: HistorialItem[];
}

function formatDate(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-PY', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function HistorialTimeline({ historial }: HistorialTimelineProps) {
  if (!historial || historial.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500 text-sm">
        No hay registros en el historial de esta propuesta.
      </div>
    );
  }

  return (
    <div className="relative border-l border-slate-200 ml-4 my-4 space-y-6">
      {historial.map((item) => (
        <div key={item.id} className="relative pl-6">
          <span className="absolute -left-2 top-1.5 h-4 w-4 rounded-full border-2 border-white bg-slate-400 ring-2 ring-slate-100" />
          
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {item.estadoAnterior && (
                  <>
                    <EstadoBadge estado={item.estadoAnterior} />
                    <span className="text-slate-400 text-xs">→</span>
                  </>
                )}
                <EstadoBadge estado={item.estadoNuevo} />
              </div>
              <time className="text-xs text-slate-500 font-medium">
                {formatDate(item.createdAt)}
              </time>
            </div>

            {item.usuario && (
              <p className="text-xs text-slate-600 font-medium">
                Por: <span className="text-slate-800">{item.usuario.nombre}</span>
                {item.usuario.rol ? ` (${item.usuario.rol})` : ''}
              </p>
            )}

            {item.comentario && (
              <p className="text-sm text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-100 italic">
                "{item.comentario}"
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default HistorialTimeline;
