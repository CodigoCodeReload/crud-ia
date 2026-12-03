'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalogos?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/catalogos');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="inline-block bg-blue-500/20 text-blue-200 px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide uppercase border border-blue-400/30">
            República del Paraguay — Portal Oficial de Leyes
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Transparencia y Acceso a la <br className="hidden sm:inline" />
            <span className="text-blue-400">Legislación Nacional</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-300">
            Consulte la base de datos oficial de leyes promulgadas, presente propuestas normativas y participe activamente en el proceso legislativo paraguayo.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 mt-8">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por número de ley, palabras clave o tema..."
                className="w-full px-5 py-4 text-slate-900 bg-white rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-colors duration-200 text-base"
            >
              Buscar Leyes
            </button>
          </form>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-4 pt-4 text-sm font-medium text-slate-300">
            <span>Búsquedas frecuentes:</span>
            <Link href="/catalogos?q=Comercio" className="hover:text-white underline underline-offset-4 decoration-blue-400">
              Comercio Electrónico
            </Link>
            <Link href="/catalogos?q=Civil" className="hover:text-white underline underline-offset-4 decoration-blue-400">
              Derecho Civil
            </Link>
            <Link href="/catalogos?camara=DIPUTADOS" className="hover:text-white underline underline-offset-4 decoration-blue-400">
              Cámara de Diputados
            </Link>
            <Link href="/catalogos?camara=SENADORES" className="hover:text-white underline underline-offset-4 decoration-blue-400">
              Cámara de Senadores
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
              <p className="text-4xl font-extrabold text-blue-900">+7,000</p>
              <p className="mt-2 text-sm font-medium text-slate-600">Leyes Registradas</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
              <p className="text-4xl font-extrabold text-blue-900">100%</p>
              <p className="mt-2 text-sm font-medium text-slate-600">Acceso Público y Libre</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
              <p className="text-4xl font-extrabold text-blue-900">2</p>
              <p className="mt-2 text-sm font-medium text-slate-600">Cámaras Legislativas</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
              <p className="text-4xl font-extrabold text-blue-900">Digital</p>
              <p className="mt-2 text-sm font-medium text-slate-600">Articulado Oficial es-PY</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services / Feature Highlights */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Servicios del Sistema Legislativo</h2>
            <p className="mt-3 text-slate-600">
              Herramientas diseñadas para la ciudadanía y las instituciones del Estado Paraguayo.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold text-xl">
                📖
              </div>
              <h3 className="text-xl font-bold text-slate-900">Catálogo Abierto</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Explore el digesto legislativo con filtros por categoría temática, año de promulgación y cámara de origen.
              </p>
              <Link href="/catalogos" className="inline-block text-sm font-semibold text-blue-700 hover:text-blue-900">
                Ir al Catálogo →
              </Link>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-bold text-xl">
                ✍️
              </div>
              <h3 className="text-xl font-bold text-slate-900">Iniciativa Ciudadana</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Cree y presente propuestas de ley con editor estructurado de articulado oficial para su revisión parlamentaria.
              </p>
              <Link href="/auth/registro" className="inline-block text-sm font-semibold text-indigo-700 hover:text-indigo-900">
                Registrarse como Proponente →
              </Link>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold text-xl">
                🛡️
              </div>
              <h3 className="text-xl font-bold text-slate-900">Trazabilidad y Auditoría</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Consulte el historial de estados, dictámenes parlamentarios y documentos probatorios de cada norma.
              </p>
              <Link href="/auth/login" className="inline-block text-sm font-semibold text-emerald-700 hover:text-emerald-900">
                Acceder a la Plataforma →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
