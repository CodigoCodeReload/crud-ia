=== src/components/common/search-bar.tsx ===
'use client';

import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SearchBarProps {
  value?: string;
  placeholder?: string;
  onSearch: (term: string) => void;
  className?: string;
  debounceMs?: number;
}

export function SearchBar({
  value = '',
  placeholder = 'Buscar por título, número de ley o palabras clave...',
  onSearch,
  className = '',
  debounceMs = 400,
}: SearchBarProps) {
  const [term, setTerm] = useState(value);

  useEffect(() => {
    setTerm(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (term !== value) {
        onSearch(term);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [term, debounceMs, onSearch, value]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(term);
  };

  return (
    <form onSubmit={handleSubmit} className={`flex w-full items-center gap-2 ${className}`}>
      <div className="relative flex-1">
        <Input
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-4 pr-10 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
        />
        {term && (
          <button
            type="button"
            onClick={() => {
              setTerm('');
              onSearch('');
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm"
            aria-label="Limpiar búsqueda"
          >
            ✕
          </button>
        )}
      </div>
      <Button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white font-medium px-5 py-2 rounded-lg">
        Buscar
      </Button>
    </form>
  );
}

export default SearchBar;

=== src/components/common/pagination.tsx ===
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }

      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <nav className={`flex items-center justify-center space-x-2 py-4 ${className}`} aria-label="Navegación de páginas">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="px-3 py-1 text-sm border-slate-300 disabled:opacity-50"
      >
        Anterior
      </Button>

      {getPageNumbers().map((page, idx) => (
        <React.Fragment key={idx}>
          {typeof page === 'number' ? (
            <Button
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              onClick={() => onPageChange(page)}
              className={`px-3.5 py-1 text-sm font-medium ${
                currentPage === page
                  ? 'bg-blue-700 text-white hover:bg-blue-800'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {page}
            </Button>
          ) : (
            <span className="px-2 py-1 text-slate-400">...</span>
          )}
        </React.Fragment>
      ))}

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="px-3 py-1 text-sm border-slate-300 disabled:opacity-50"
      >
        Siguiente
      </Button>
    </nav>
  );
}

export default Pagination;

=== src/app/page.tsx ===
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SearchBar from '@/components/common/search-bar';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (term: string) => {
    if (term.trim()) {
      router.push(`/catalogos?q=${encodeURIComponent(term.trim())}`);
    } else {
      router.push('/catalogos');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-900 via-blue-800 to-slate-900 text-white py-20 px-4 sm:px-6 lg:px-8 text-center shadow-md">
        <div className="max-w-4xl mx-auto space-y-6">
          <span className="inline-block bg-blue-700 text-blue-100 text-xs px-3 py-1 rounded-full font-semibold uppercase tracking-wider">
            República del Paraguay • Sistema Legislativo
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Portal Oficial de Leyes y Iniciativas Ciudadanas
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Consulte el catálogo oficial de leyes vigentes, acceda a los textos legalizados y participe en el proceso de creación normativa.
          </p>

          <div className="max-w-2xl mx-auto pt-4">
            <SearchBar
              value={searchTerm}
              onSearch={handleSearch}
              placeholder="Ingrese número de ley, tema o palabra clave..."
            />
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link href="/catalogos">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg shadow">
                Explorar Catálogo Completo
              </Button>
            </Link>
            <Link href="/auth/registro">
              <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/30 font-semibold px-6 py-2.5 rounded-lg">
                Registrarse como Ciudadano
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Secciones Informativas */}
      <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 bg-blue-100 text-blue-800 rounded-lg flex items-center justify-center text-xl font-bold">
            📜
          </div>
          <h3 className="text-xl font-bold text-slate-900">Catálogo Transparente</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Acceso público a la normativa nacional aprobada, estructurada formalmente por categorías y cámaras legislativas.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 bg-blue-100 text-blue-800 rounded-lg flex items-center justify-center text-xl font-bold">
            ✍️
          </div>
          <h3 className="text-xl font-bold text-slate-900">Iniciativas Digitales</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Los ciudadanos autenticados pueden estructurar y presentar anteproyectos de ley para la revisión oficial.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 bg-blue-100 text-blue-800 rounded-lg flex items-center justify-center text-xl font-bold">
            🛡️
          </div>
          <h3 className="text-xl font-bold text-slate-900">Trazabilidad e Integridad</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Seguimiento riguroso con auditoría de cambios de estado y numeración correlativa única garantizada por la plataforma.
          </p>
        </div>
      </section>

      {/* Footer minimal */}
      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm border-t border-slate-800">
        <p>© {new Date().getFullYear()} Sistema de Leyes de la República del Paraguay. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

=== src/app/auth/login/page.tsx ===
'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        cedula,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError('Cédula o contraseña incorrectas. Por favor verifique sus datos.');
      } else {
        router.push('/catalogos');
        router.refresh();
      }
    } catch (err: any) {
      setError('Ocurrió un error al intentar iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md border border-slate-200">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900">Acceso al Sistema</h2>
          <p className="text-sm text-slate-600">
            Ingrese sus credenciales para acceder a la plataforma de Leyes Paraguay
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded text-sm" role="alert">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="cedula" className="block text-sm font-medium text-slate-700 mb-1">
                Número de Cédula (CI)
              </label>
              <Input
                id="cedula"
                name="cedula"
                type="text"
                required
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                placeholder="Ej. 1234567"
                className="w-full"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                Contraseña
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg shadow disabled:opacity-50"
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Button>

          <div className="text-center text-sm text-slate-600 pt-2">
            ¿Aún no posee una cuenta?{' '}
            <Link href="/auth/registro" className="font-semibold text-blue-700 hover:text-blue-800 underline">
              Regístrese aquí
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

=== src/app/auth/registro/page.tsx ===
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function RegistroPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre,
          email,
          cedula,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ocurrió un error en el registro');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md border border-slate-200">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900">Registro de Ciudadano</h2>
          <p className="text-sm text-slate-600">
            Cree una cuenta para proponer iniciativas y dar seguimiento a sus proyectos.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded text-sm">
            ¡Registro completado exitosamente! Redirigiendo a inicio de sesión...
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-slate-700 mb-1">
              Nombre Completo
            </label>
            <Input
              id="nombre"
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Juan Pérez"
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="cedula" className="block text-sm font-medium text-slate-700 mb-1">
              Número de Cédula (CI)
            </label>
            <Input
              id="cedula"
              type="text"
              required
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              placeholder="Ej. 3892104"
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Correo Electrónico
            </label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Contraseña
            </label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full"
            />
          </div>

          <Button
            type="submit"
            disabled={loading || success}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg shadow disabled:opacity-50 mt-4"
          >
            {loading ? 'Procesando registro...' : 'Crear Cuenta'}
          </Button>

          <div className="text-center text-sm text-slate-600 pt-2">
            ¿Ya tiene una cuenta registrada?{' '}
            <Link href="/auth/login" className="font-semibold text-blue-700 hover:text-blue-800 underline">
              Iniciar Sesión
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

=== src/app/catalogos/page.tsx ===
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import SearchBar from '@/components/common/search-bar';
import Pagination from '@/components/common/pagination';
import { formatLeyNumber } from '@/lib/utils';

interface LeyItem {
  id: string;
  titulo: string;
  resumen: string;
  numeroLey: number | null;
  anioLey: number | null;
  camaraOrigen: string;
  createdAt: string;
  categoria: {
    id: string;
    nombre: string;
  };
}

export default function CatalogosPage() {
  const [leyes, setLeyes] = useState<LeyItem[]>([]);
  const [categorias, setCategorias] = useState<{ id: string; nombre: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('');
  const [selectedCamara, setSelectedCamara] = useState('');
  const [selectedAnio, setSelectedAnio] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const cargarLeyes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.set('q', searchTerm);
      if (selectedCategoria) params.set('categoriaId', selectedCategoria);
      if (selectedCamara) params.set('camara', selectedCamara);
      if (selectedAnio) params.set('anio', selectedAnio);
      params.set('page', page.toString());
      params.set('limit', '10');

      const res = await fetch(`/api/leyes?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLeyes(data.datos || data.leyes || []);
        setTotalPages(data.paginacion?.paginas || data.totalPages || 1);
      }
    } catch (error) {
      console.error('Error al cargar catálogo de leyes:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategoria, selectedCamara, selectedAnio, page]);

  useEffect(() => {
    // Cargar categorías disponibles
    fetch('/api/admin/categorias')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCategorias(Array.isArray(data) ? data : data.categorias || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    cargarLeyes();
  }, [cargarLeyes]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Catálogo Público de Leyes</h1>
          <p className="text-slate-600 text-sm mt-1">
            Consulte las leyes promulgadas y vigentes de la República del Paraguay.
          </p>
        </div>

        {/* Barra de Búsqueda y Filtros */}
<div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Buscar por título o número</label>
              <SearchBar
                value={searchTerm}
                onChange={(val) => { setSearchTerm(val); setPage(1); }}
                placeholder="Ej: Comercio Electrónico, Ley 7123..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Categoría</label>
              <select
                className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                value={selectedCategoria}
                onChange={(e) => { setSelectedCategoria(e.target.value); setPage(1); }}
              >
                <option value="">Todas las categorías</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Cámara de Origen</label>
              <select
                className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                value={selectedCamara}
                onChange={(e) => { setSelectedCamara(e.target.value); setPage(1); }}
              >
                <option value="">Todas las cámaras</option>
                <option value="SENADORES">Senadores</option>
                <option value="DIPUTADOS">Diputados</option>
              </select>
            </div>
          </div>
        </div>

        {/* Resultados */}
        {loading ? (
          <div className="text-center py-12 text-slate-500">Cargando catálogo de leyes...</div>
        ) : leyes.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-slate-200 text-slate-500">
            No se encontraron leyes aprobadas con los criterios seleccionados.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {leyes.map((ley) => (
              <div key={ley.id} className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
                      Ley N° {ley.numeroLey}/{ley.anioLey}
                    </span>
                    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                      Cámara: {ley.camaraOrigen}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{ley.titulo}</h2>
                  <p className="text-slate-600 text-sm line-clamp-3">{ley.resumen}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {ley.categoria?.nombre || 'General'}
                  </span>
                  <Link href={`/leyes/${ley.id}`}>
                    <Button variant="outline" size="sm">
                      Ver detalle completo &rarr;
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-center pt-4">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}

=== src/app/leyes/[id]/page.tsx ===
'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { formatDateEsPY } from '@/lib/utils';

interface Articulo {
  articulo: number;
  texto: string;
}

interface LeyDetalle {
  id: string;
  titulo: string;
  resumen: string;
  articulado: Articulo[] | any;
  camaraOrigen: string;
  numeroLey: number | null;
  anioLey: number | null;
  archivoPdfUrl: string | null;
  createdAt: string;
  updatedAt: string;
  categoria?: {
    nombre: string;
  };
}

export default function LeyDetallePage() {
  const params = useParams();
  const [ley, setLey] = useState<LeyDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/leyes/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error('No se pudo obtener la ley solicitada');
        return res.json();
      })
      .then((data) => {
        setLey(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [params?.id]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500">Cargando ley...</p>
      </div>
    );
  }

  if (error || !ley) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Ley no encontrada</h2>
        <p className="text-slate-600 mt-2">{error || 'No existe la ley consultada.'}</p>
        <Link href="/catalogos" className="mt-4 inline-block">
          <Button variant="outline">Volver al catálogo</Button>
        </Link>
      </div>
    );
  }

  const articulosList: Articulo[] = Array.isArray(ley.articulado) ? ley.articulado : [];

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link href="/catalogos" className="text-sm text-slate-500 hover:text-slate-800 mb-4 inline-block">
            &larr; Volver al catálogo de leyes
          </Link>

          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <span className="inline-block bg-slate-900 text-white text-sm font-extrabold px-3 py-1 rounded">
                  Ley N° {ley.numeroLey}/{ley.anioLey}
                </span>
                <p className="text-xs text-slate-500 uppercase tracking-wider mt-2 font-semibold">
                  Cámara de Origen: {ley.camaraOrigen} | Categoría: {ley.categoria?.nombre || 'General'}
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  Imprimir / PDF
                </Button>
                {ley.archivoPdfUrl && (
                  <a href={ley.archivoPdfUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="default" size="sm">
                      Descargar PDF Oficial
                    </Button>
                  </a>
                )}
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{ley.titulo}</h1>
              <p className="text-xs text-slate-400 mt-2">
                Promulgación / Registro: {formatDateEsPY(ley.createdAt)}
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Resumen Oficial</h3>
              <p className="text-slate-700 text-sm leading-relaxed">{ley.resumen}</p>
            </div>

            <div className="space-y-6 pt-4">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-2">Articulado Oficial</h2>

              {articulosList.length === 0 ? (
                <p className="text-slate-500 text-sm italic">No hay artículos cargados para esta ley.</p>
              ) : (
                articulosList.map((art, idx) => (
                  <div key={idx} className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">Artículo {art.articulo || idx + 1}°</h4>
                    <p className="text-slate-700 text-sm leading-relaxed pl-4 border-l-2 border-slate-300">
                      {art.texto}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
