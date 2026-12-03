'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export interface ArticuloItem {
  articulo: number;
  texto: string;
}

export interface VistaPreviaModalProps {
  isOpen: boolean;
  onClose: () => void;
  titulo: string;
  resumen: string;
  articulado: ArticuloItem[];
  camaraOrigen: string;
  categoriaNombre?: string;
  onConfirmSubmit?: () => void;
  isSubmitting?: boolean;
}

export function VistaPreviaModal({
  isOpen,
  onClose,
  titulo,
  resumen,
  articulado,
  camaraOrigen,
  categoriaNombre,
  onConfirmSubmit,
  isSubmitting = false,
}: VistaPreviaModalProps) {
  if (!isOpen) return null;

  const camaraTexto =
    camaraOrigen === 'SENADORES'
      ? 'H. Cámara de Senadores'
      : camaraOrigen === 'DIPUTADOS'
      ? 'H. Cámara de Diputados'
      : camaraOrigen;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto p-6 bg-white rounded-lg shadow-xl border border-slate-200">
        <DialogHeader className="border-b pb-4 mb-4 text-center">
          <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
            República del Paraguay
          </p>
          <p className="font-serif text-sm font-bold text-slate-700">
            {camaraTexto}
          </p>
          <DialogTitle className="text-xl font-bold text-slate-900 mt-2">
            PROYECTO DE LEY
          </DialogTitle>
          {categoriaNombre && (
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {categoriaNombre}
            </span>
          )}
        </DialogHeader>

        <div className="space-y-6 my-4 text-slate-800">
          <div>
            <h4 className="text-xs uppercase font-semibold text-slate-500 mb-1">
              Título del Proyecto
            </h4>
            <p className="text-base font-semibold text-slate-900 leading-snug">
              {titulo || 'Sin título especificado'}
            </p>
          </div>

          <div>
            <h4 className="text-xs uppercase font-semibold text-slate-500 mb-1">
              Exposición de Motivos / Resumen
            </h4>
            <div className="bg-slate-50 p-3 rounded-md text-sm leading-relaxed border border-slate-200 whitespace-pre-wrap">
              {resumen || 'Sin resumen proporcionado.'}
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase font-semibold text-slate-500 mb-3">
              Texto del Articulado
            </h4>
            {articulado && articulado.length > 0 ? (
              <div className="space-y-3 font-serif">
                {articulado.map((art) => (
                  <div
                    key={art.articulo}
                    className="p-3 bg-white border border-slate-200 rounded text-sm text-slate-900 leading-relaxed shadow-sm"
                  >
                    <span className="font-bold mr-2 text-slate-900">
                      Artículo {art.articulo}º.-
                    </span>
                    <span>{art.texto}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm italic text-slate-500">
                No se han agregado artículos al proyecto.
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 mt-6">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cerrar Vista Previa
          </Button>
          {onConfirmSubmit && (
            <Button onClick={onConfirmSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Enviando...' : 'Confirmar y Enviar'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default VistaPreviaModal;
