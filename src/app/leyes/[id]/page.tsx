'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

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
  categoria: {
    id: string;
    nombre: string;
  };
}

export default function LeyDetallePage() {
  const params = useParams();
  const id = params?.id as string;

  const [ley, setLey] = useState<LeyDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function fetchLey() {
      try {
        setLoading(true);
        const res = await fetch(`/api/leyes/${id}`);
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('La ley solicitada no fue encontrada.');
          }
          throw new Error('Error al cargar la información de la ley.');
        }
        const data = await res.json();
        setLey(data);
      } catch (err: any) {
        setError(err.message || 'Error al obtener la ley');
      } finally {
        setLoading(false);
      }
    }
    fetchLey();
  }, [id]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (error || !ley) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-lg mb-6 border border-red-200">
          <h2 className="text-xl font-bold mb-2">No se pudo cargar la ley</h2>
          <p>{error || 'Registro no encontrado'}</p>
        </div>
        <Link
          href="/catalogos"
          className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50"
        >
          &larr; Volver al catálogo
        </Link>
      </div>
    );
  }

  const articulos: Articulo[] = Array.isArray(ley.articulado)
    ? ley.articulado
    : typeof ley.articulado === 'string'
    ? JSON.parse(ley.articulado)
    : [];

  const leyTitulo = ley.numeroLey && ley.anioLey
    ? `Ley N° ${ley.numeroLey}/${ley.anioLey}`
    : 'Ley Aprobada';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* NAVEGACIÓN Y ACCIONES */}
      <div className="mb-6 flex justify-between items-center print:hidden">
        <Link
          href="/catalogos"
          className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 font-medium"
        >
          &larr; Volver al catálogo público
        </Link>
        <div className="flex gap-2">
          {ley.archivoPdfUrl && (
            <a
              href={ley.archivoPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-md hover:bg-slate-700 transition"
            >
              Descargar PDF
            </a>
          )}
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 transition"
          >
            Imprimir
          </button>
        </div>
      </div>

      {/* ENCABEZADO Y METADATOS */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
          <span className="bg-blue-100 text-blue-800 font-semibold px-2.5 py-0.5 rounded">
            {ley.categoria?.nombre || 'General'}
          </span>
          <span className="bg-slate-100 text-slate-700 font-medium px-2.5 py-0.5 rounded">
            Cámara de Origen: {ley.camaraOrigen}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
          {leyTitulo}: {ley.titulo}
        </h1>

        <div className="text-sm text-slate-500 mb-6">
          Fecha de Publicación / Registro: {new Date(ley.createdAt).toLocaleDateString('es-PY', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h2 className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-2">Resumen de la Norma</h2>
          <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-md border border-slate-100">
            {ley.resumen}
          </p>
        </div>
      </div>

      {/* ARTICULADO OFICIAL */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6 pb-2 border-b border-slate-200">
          Texto Promulgado - Articulado Oficial
        </h2>

        {articulos.length > 0 ? (
          <div className="space-y-6">
            {articulos.map((art, index) => (
              <div key={index} className="pl-4 border-l-2 border-slate-300 hover:border-slate-800 transition">
                <h3 className="font-bold text-slate-900 mb-1">
                  Artículo {art.articulo}°
                </h3>
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {art.texto}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 italic">No hay detalles de articulado disponibles para esta ley.</p>
        )}
      </div>
    </div>
  );
}
