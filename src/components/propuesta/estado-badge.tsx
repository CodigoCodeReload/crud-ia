import React from 'react';

export type EstadoPropuestaType =
  | 'BORRADOR'
  | 'PENDIENTE'
  | 'EN_REVISION'
  | 'APROBADA'
  | 'RECHAZADA'
  | 'OBSERVADA'
  | string;

interface EstadoBadgeProps {
  estado: EstadoPropuestaType;
  className?: string;
}

const estadoConfig: Record<string, { label: string; className: string }> = {
  BORRADOR: {
    label: 'Borrador',
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  PENDIENTE: {
    label: 'Pendiente',
    className: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  EN_REVISION: {
    label: 'En Revisión',
    className: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  APROBADA: {
    label: 'Aprobada',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  RECHAZADA: {
    label: 'Rechazada',
    className: 'bg-red-100 text-red-800 border-red-300',
  },
  OBSERVADA: {
    label: 'Observada',
    className: 'bg-orange-100 text-orange-800 border-orange-300',
  },
};

export function EstadoBadge({ estado, className = '' }: EstadoBadgeProps) {
  const config = estadoConfig[estado] || {
    label: estado,
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${config.className} ${className}`}
    >
      {config.label}
    </span>
  );
}

export default EstadoBadge;
