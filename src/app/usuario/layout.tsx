import React from 'react';
import Link from 'next/link';

export default function UsuarioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full space-y-6">
      <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel del Ciudadano</h1>
          <p className="text-sm text-slate-600">
            Gestione sus propuestas de ley, seguimiento de estados y configuración de perfil.
          </p>
        </div>
        <nav className="flex items-center space-x-2 text-sm font-medium">
          <Link
            href="/usuario/propuestas"
            className="px-3 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            Mis Propuestas
          </Link>
          <Link
            href="/usuario/propuestas/nueva"
            className="px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            + Nueva Propuesta
          </Link>
          <Link
            href="/usuario/perfil"
            className="px-3 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            Mi Perfil
          </Link>
        </nav>
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}
