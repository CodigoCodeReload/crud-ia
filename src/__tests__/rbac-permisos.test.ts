import { describe, it, expect } from 'vitest';
import { Rol, EstadoPropuesta } from '@prisma/client';

interface TestUser {
  id: string;
  rol: Rol;
}

interface TestPropuesta {
  id: string;
  usuarioId: string;
  estado: EstadoPropuesta;
}

function validarAccesoEdicion(usuario: TestUser, propuesta: TestPropuesta): boolean {
  if (usuario.id !== propuesta.usuarioId && usuario.rol !== Rol.ADMIN) {
    throw new Error('403: No tienes permiso para acceder a esta propuesta');
  }
  if (usuario.rol === Rol.USUARIO && ![EstadoPropuesta.BORRADOR, EstadoPropuesta.OBSERVADA].includes(propuesta.estado)) {
    throw new Error('400: No se puede editar una propuesta en estado ' + propuesta.estado);
  }
  return true;
}

function validarAccesoAdmin(usuario: TestUser): boolean {
  if (usuario.rol !== Rol.ADMIN) {
    throw new Error('401: Requiere rol de administrador');
  }
  return true;
}

describe('Pruebas RBAC y Control de Acceso a Recursos', () => {
  const usuarioA: TestUser = { id: 'usr-1', rol: Rol.USUARIO };
  const usuarioB: TestUser = { id: 'usr-2', rol: Rol.USUARIO };
  const admin: TestUser = { id: 'admin-1', rol: Rol.ADMIN };

  const propuestaUserA: TestPropuesta = { id: 'prop-1', usuarioId: 'usr-1', estado: EstadoPropuesta.BORRADOR };
  const propuestaBloqueada: TestPropuesta = { id: 'prop-2', usuarioId: 'usr-1', estado: EstadoPropuesta.PENDIENTE };

  it('un usuario puede editar su propia propuesta en borrador', () => {
    expect(validarAccesoEdicion(usuarioA, propuestaUserA)).toBe(true);
  });

  it('prohíbe a un usuario acceder o editar propuesta de otro usuario', () => {
    expect(() => validarAccesoEdicion(usuarioB, propuestaUserA)).toThrow('403');
  });

  it('prohíbe a un usuario modificar propuesta enviada o en estado no editable', () => {
    expect(() => validarAccesoEdicion(usuarioA, propuestaBloqueada)).toThrow('400');
  });

  it('impide a usuarios normales acceder a funciones administrativas', () => {
    expect(() => validarAccesoAdmin(usuarioA)).toThrow('401');
    expect(validarAccesoAdmin(admin)).toBe(true);
  });
});
