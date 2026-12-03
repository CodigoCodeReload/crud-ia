'use client';
import React from 'react';

export function Navbar() {
  return (
    <header className="border-b bg-white shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <a href="/" className="font-bold text-lg text-blue-900 flex items-center gap-2">
          <span>🏛️ Sistema de Leyes PY</span>
        </a>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <a href="/catalogos" className="text-slate-700 hover:text-blue-600 transition-colors">Catálogo Público</a>
          <a href="/usuario/propuestas" className="text-slate-700 hover:text-blue-600 transition-colors">Mis Propuestas</a>
          <a href="/auth/login" className="text-slate-700 hover:text-blue-600 transition-colors">Iniciar Sesión</a>
        </nav>
      </div>
    </header>
  );
}
