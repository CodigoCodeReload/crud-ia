=== 'aprobar') {
        body = { numeroLey: Number(numeroLey), anioLey: Number(anioLey) };
      } else {
        body = { comentario };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'Error en la solicitud');
      }

      setMensaje({ tipo: 'exito', texto: `Propuesta ${modalMode}da con éxito.` });
      setModalMode(null);
      setPropuesta(resData);
    } catch (err: any) {
      setMensaje({ tipo: 'error', texto: err.message || 'Error al procesar la decisión' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6">Cargando propuesta...</div>;
  if (!propuesta) return <div className="p-6 text-red-600">Propuesta no encontrada.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';

const navItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
  { label: 'Bandeja de Revisión', href: '/admin/revision', icon: '📋' },
  { label: 'Gestión de Usuarios', href: '/admin/usuarios', icon: '👥' },
  { label: 'Categorías', href: '/admin/categorias', icon: '🏷️' },
  { label: 'Auditoría', href: '/admin/auditoria', icon: '🛡️' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600 font-medium">Cargando panel de administración...</p>
      </div>
    );
  }

  const userRole = session?.user?.role || (session?.user as any)?.rol;

  if (status === 'unauthenticated' || userRole !== 'ADMIN') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6 text-center">
        <div className="bg-white p-8 rounded-xl shadow-md max-w-md w-full space-y-4">
          <h1 className="text-2xl font-bold text-red-600">Acceso Restringido</h1>
          <p className="text-slate-600 text-sm">
            Se requieren permisos de administrador para acceder a este panel.
          </p>
          <Link
            href="/auth/login"
            className="inline-block px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition"
          >
            Iniciar Sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col flex-shrink-0 shadow-lg">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold tracking-tight text-white">Administración</h2>
          <p className="text-xs text-slate-400 mt-1">Leyes Paraguay - Panel Admin</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800 text-xs text-slate-400 flex flex-col space-y-1">
          <p className="truncate font-semibold text-slate-200">
            {session?.user?.name || session?.user?.email}
          </p>
          <span className="inline-block px-2 py-0.5 bg-blue-900 text-blue-200 text-[10px] rounded w-max uppercase tracking-wider font-bold">
            {userRole}
          </span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
