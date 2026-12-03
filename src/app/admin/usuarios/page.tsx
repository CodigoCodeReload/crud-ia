'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  cedula: string;
  rol: 'USUARIO' | 'ADMIN';
  estado: 'ACTIVO' | 'INACTIVO';
  createdAt: string;
}

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [rolFiltro, setRolFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  const cargarUsuarios = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagina.toString(),
        limit: '10',
        ...(busqueda && { search: busqueda }),
        ...(rolFiltro && { rol: rolFiltro }),
        ...(estadoFiltro && { estado: estadoFiltro }),
      });
      const res = await fetch(`/api/admin/usuarios?${params.toString()}`);
      if (!res.ok) throw new Error('Error al cargar usuarios');
      const data = await res.json();
      setUsuarios(data.usuarios || data.data || []);
      setTotalPaginas(data.totalPaginas || data.totalPages || 1);
    } catch (err: any) {
      setMensaje({ tipo: 'error', texto: err.message || 'Error al obtener lista de usuarios' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, [pagina, rolFiltro, estadoFiltro]);

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    setPagina(1);
    cargarUsuarios();
  };

  const actualizarUsuario = async (id: string, nuevoRol?: 'USUARIO' | 'ADMIN', nuevoEstado?: 'ACTIVO' | 'INACTIVO') => {
    try {
      const res = await fetch('/api/admin/usuarios', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...(nuevoRol && { rol: nuevoRol }), ...(nuevoEstado && { estado: nuevoEstado }) }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al actualizar usuario');
      }
      setMensaje({ tipo: 'exito', texto: 'Usuario actualizado correctamente' });
      cargarUsuarios();
    } catch (err: any) {
      setMensaje({ tipo: 'error', texto: err.message || 'Error al actualizar usuario' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Usuarios</h1>
          <p className="text-slate-600 text-sm">Administra roles y permisos del personal y ciudadanos.</p>
        </div>
      </div>

      {mensaje && (
        <div className={`p-4 rounded-md text-sm ${mensaje.tipo === 'exito' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
          {mensaje.texto}
        </div>
      )}

      <form onSubmit={handleBuscar} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-4 md:space-y-0 md:flex md:gap-4 md:items-end">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Buscar por Nombre / Cédula / Email</label>
          <Input
            type="text"
            placeholder="Escriba término de búsqueda..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="w-full md:w-48">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Filtrar por Rol</label>
          <select
            value={rolFiltro}
            onChange={(e) => { setRolFiltro(e.target.value); setPagina(1); }}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">Todos los roles</option>
            <option value="USUARIO">Ciudadano (USUARIO)</option>
            <option value="ADMIN">Administrador (ADMIN)</option>
          </select>
        </div>

        <div className="w-full md:w-48">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Filtrar por Estado</label>
          <select
            value={estadoFiltro}
            onChange={(e) => { setEstadoFiltro(e.target.value); setPagina(1); }}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">Todos los estados</option>
            <option value="ACTIVO">Activo</option>
            <option value="INACTIVO">Inactivo</option>
          </select>
        </div>

        <Button type="submit" variant="default">
          Buscar
        </Button>
      </form>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 border-b border-slate-200 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-3">Nombre</th>
                <th className="px-6 py-3">Cédula / Email</th>
                <th className="px-6 py-3">Rol</th>
                <th className="px-6 py-3">Estado</th>
                <th className="px-6 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No se encontraron usuarios registrados.
                  </td>
                </tr>
              ) : (
                usuarios.map((usr) => (
                  <tr key={usr.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{usr.nombre}</td>
                    <td className="px-6 py-4">
                      <div>CI: {usr.cedula}</div>
                      <div className="text-xs text-slate-400">{usr.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={usr.rol}
                        onChange={(e) => actualizarUsuario(usr.id, e.target.value as 'USUARIO' | 'ADMIN', undefined)}
                        className="px-2 py-1 border border-slate-300 rounded text-xs font-semibold bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        <option value="USUARIO">USUARIO</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${usr.estado === 'ACTIVO' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {usr.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant={usr.estado === 'ACTIVO' ? 'outline' : 'default'}
                        className="text-xs py-1 h-auto"
                        onClick={() => actualizarUsuario(usr.id, undefined, usr.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO')}
                      >
                        {usr.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPaginas > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
            <span className="text-xs text-slate-500">
              Página {pagina} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
