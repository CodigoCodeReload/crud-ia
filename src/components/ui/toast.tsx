'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ToastMessage {
  id: string;
  type?: 'success' | 'error' | 'info';
  title?: string;
  message: string;
}

export function Toast({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  const bg = toast.type === 'error' ? 'bg-red-600' : toast.type === 'success' ? 'bg-green-600' : 'bg-slate-800';
  return (
    <div className={cn('text-white p-4 rounded-md shadow-lg flex items-center justify-between gap-4 min-w-[280px]', bg)}>
      <div>
        {toast.title && <h4 className="font-bold text-sm">{toast.title}</h4>}
        <p className="text-xs">{toast.message}</p>
      </div>
      <button onClick={onClose} className="text-white hover:opacity-80 text-sm">✕</button>
    </div>
  );
}
