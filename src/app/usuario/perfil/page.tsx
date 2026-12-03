'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function PerfilPage() {
  const { data: session, update } = useSession();
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [cedula, setCedula] = useState('');

  const [passwordActual, setPasswordActual] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');

  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (session?.user) {
      setNombre(session.user.name || '');
      setEmail(session.user.email || '');
      // @ts-ignore
      setCedula(session.user.cedula || '');
    }
  }, [session]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setLoadingProfile(true);

    try {
      const res = await fetch('/api/usuario/perfil', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al actualizar el perfil');
      }

      setProfileMsg({ type: 'success', text: 'Perfil actualizado correctamente' });
      if (update) {
        await update({ name: nombre });
      }
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.message || 'Ocurrió un error al actualizar' });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);

    if (passwordNueva.length < 8) {
      setPassMsg({ type: 'error', text: 'La nueva contraseña debe tener al menos 8 caracteres' });
      return;
    }

    if (passwordNueva !== confirmarPassword) {
      setPassMsg({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    setLoadingPassword(true);

    try {
      const res = await fetch('/api/usuario/perfil/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passwordActual, passwordNueva }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al cambiar la contraseña');
      }

      setPassMsg({ type: 'success', text: 'Contraseña actualizada con éxito' });
      setPasswordActual('');
      setPasswordNueva('');
      setConfirmarPassword('');
    } catch (err: any) {
      setPassMsg({ type: 'error', text: err.message || 'Ocurrió un error al cambiar la contraseña' });
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Perfil de Usuario</h1>
        <p className="text-slate-600 text-sm mt-1">
          Gestiona tu información personal y la seguridad de tu cuenta.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Datos Personales */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-100">
            Información Personal
          </h2>

          {profileMsg && (
            <div
              className={`p-3 rounded text-sm mb-4 ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nombre Completo
              </label>
              <Input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cédula de Identidad
              </label>
              <Input
                type="text"
                value={cedula}
                disabled
                className="bg-slate-50 text-slate-500 cursor-not-allowed"
              />
              <p className="text-xs text-slate-500 mt-1">El número de cédula no se puede modificar.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <Input
                type="email"
                value={email}
                disabled
                className="bg-slate-50 text-slate-500 cursor-not-allowed"
              />
              <p className="text-xs text-slate-500 mt-1">Para modificar el correo contacta a soporte.</p>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={loadingProfile} className="w-full">
                {loadingProfile ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </div>
          </form>
        </div>

        {/* Seguridad */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-100">
            Cambiar Contraseña
          </h2>

          {passMsg && (
            <div
              className={`p-3 rounded text-sm mb-4 ${
                passMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {passMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Contraseña Actual
              </label>
              <Input
                type="password"
                value={passwordActual}
                onChange={(e) => setPasswordActual(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nueva Contraseña
              </label>
              <Input
                type="password"
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Confirmar Nueva Contraseña
              </label>
              <Input
                type="password"
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                required
              />
            </div>

            <div className="pt-2">
              <Button type="submit" variant="outline" disabled={loadingPassword} className="w-full">
                {loadingPassword ? 'Actualizando...' : 'Cambiar Contraseña'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
