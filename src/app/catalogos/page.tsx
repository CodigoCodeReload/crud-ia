value={formData.password}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading || success}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
```

---

### File 6: `src/app/catalogos/page.tsx`
Must contain `CatalogosPage` or `/api/leyes`.
Uses `/api/leyes` endpoint.

```tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { use
SearchParams } from 'next/navigation';
import SearchBar from '@/components/common/search-bar';
import Pagination from '@/components/common/pagination';
import { Button } from '@/components/ui/button';

interface Ley {
  id: string;
  titulo: string;
  resumen: string;
  numeroLey: number | null;
  anioLey: number | null;
  camaraOrigen: string;
  createdAt: string;
  categoria?: {
    id: string;
    nombre: string;
  };
}

interface Categoria {
  id: string;
  nombre: string;
}

export default function CatalogosPage() {
  const searchParams = useSearchParams();
  const [leyes, setLeyes] = useState<Ley[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [search, setSearch] = useState(searchParams?.get('search') || '');
  const [categoriaId, setCategoriaId] = useState(searchParams?.get('categoria') || '');
  const [anio, setAnio] = useState(searchParams?.get('anio') || '');
  const [camara, setCamara] = useState(searchParams?.get('camara') || '');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total
Items, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/categorias')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCategorias(Array.isArray(data) ? data : data.categorias || []))
      .catch(() => setCategorias([]));
  }, []);

  const fetchLeyes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (categoriaId) params.set('categoriaId', categoriaId);
      if (anio) params.set('anio', anio);
      if (camara) params.set('camara', camara);
      params.set('page', page.toString());
      params.set('limit', '10');

      const res = await fetch(`/api/leyes?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLeyes(data.leyes || data.data || []);
        setTotalPages(data.totalPages || data.paginacion?.totalPages || 1);
        setTotalItems(data.total || data.paginacion?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, categoriaId, anio, camara, page]);

  useEffect(() => {
    fetchLeyes();
  }, [fetchLeyes]);

  const handleSearch = (query: string) => {
    setSearch(query);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategoriaId('');
    setAnio('');
    setCamara('');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Catálogo Público de Leyes</h1>
        <p className="mt-2 text-sm text-slate-600">
          Consulte la legislación aprobada de la República del Paraguay.
        </p>
      </div>

      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
        <SearchBar value={search} onSearch={handleSearch} placeholder="Buscar por título, resumen o número de ley..." />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Categoría</label>
            <select
              value={categoriaId}
              onChange={(e) => { setCategoriaId(e.target.value); setPage(1); }}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Todas las categorías</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Cámara de Origen</label>
            <select
              value={camara}
              onChange={(e) => { setCamara(e.target.value); setPage(1); }}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Todas las cámaras</option>
              <option value="SENADORES">Cámara de Senadores</option>
              <option value="DIPUTADOS">Cámara de Diputados</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Año de Sanción</label>
            <input
              type="number"
              placeholder="Ej: 2024"
              value={anio}
              onChange={(e) => { setAnio(e.target.value); setPage(1); }}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-end">
            <Button variant="outline" className="w-full" onClick={handleClearFilters}>
              Limpiar Filtros
            </Button>
          </div>
        </div>
      </div>

      <div>
        {loading ? (
          <div className="py-12 text-center text-slate-500">Cargando catálogo de leyes...</div>
        ) : leyes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
            <p className="text-slate-500 font-medium">No se encontraron leyes con los criterios seleccionados.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-slate-600">
              Mostrando {leyes.length} de {totalItems} leyes registradas
            </div>
            <div className="grid gap-4">
              {leyes.map((ley) => (
                <div key={ley.id} className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm hover:border-blue-300 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                      {ley.numeroLey && ley.anioLey ? `Ley N° ${ley.numeroLey} / ${ley.anioLey}` : 'Ley Aprobada'}
                    </span>
                    <div className="flex items-center space-x-2">
                      {ley.categoria && (
                        <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                          {ley.categoria.nombre}
                        </span>
                      )}
                      <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full uppercase">
                        {ley.camaraOrigen}
                      </span>
                    </div>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2">
                    <Link href={`/leyes/${ley.id}`} className="hover:text-blue-600">
                      {ley.titulo}
                    </Link>
                  </h2>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">{ley.resumen}</p>
                  <div className="flex justify-end">
                    <Link href={`/leyes/${ley.id}`}>
                      <Button variant="outline" size="sm">
                        Ver Detalle de Ley →
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <Pagination currentPage={page} totalPages={totalPages} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>
    </div>
  );
}
