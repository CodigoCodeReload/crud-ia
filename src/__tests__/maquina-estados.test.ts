import { describe, it, expect } from 'vitest';
import { EstadoPropuesta } from '@prisma/client';

function validarTransicionEstado(estadoActual: EstadoPropuesta, nuevoEstado: EstadoPropuesta, comentario?: string) {
  const transicionesValidas: Record<EstadoPropuesta, EstadoPropuesta[]> = {
    BORRADOR: [EstadoPropuesta.PENDIENTE],
    PENDIENTE: [EstadoPropuesta.EN_REVISION],
    EN_REVISION: [EstadoPropuesta.APROBADA, EstadoPropuesta.RECHAZADA, EstadoPropuesta.OBSERVADA],
    OBSERVADA: [EstadoPropuesta.PENDIENTE],
    APROBADA: [],
    RECHAZADA: [],
  };

  if (!transicionesValidas[estadoActual]?.includes(nuevoEstado)) {
    throw new Error(`Transición inválida de ${estadoActual} a ${nuevoEstado}`);
  }

  if ([EstadoPropuesta.RECHAZADA, EstadoPropuesta.OBSERVADA].includes(nuevoEstado) && (!comentario || comentario.trim() === '')) {
    throw new Error('Comentario obligatorio para rechazar u observar');
  }

  return true;
}

describe('Máquina de Estados Parlamentarios', () => {
  it('permite enviar borrador a pendiente', () => {
    expect(validarTransicionEstado(EstadoPropuesta.BORRADOR, EstadoPropuesta.PENDIENTE)).toBe(true);
  });

  it('permite enviar propuesta observada a pendiente tras correcciones', () => {
    expect(validarTransicionEstado(EstadoPropuesta.OBSERVADA, EstadoPropuesta.PENDIENTE)).toBe(true);
  });

  it('permite a un admin pasar propuesta de pendiente a en revision', () => {
    expect(validarTransicionEstado(EstadoPropuesta.PENDIENTE, EstadoPropuesta.EN_REVISION)).toBe(true);
  });

  it('permite aprobar una propuesta en revision', () => {
    expect(validarTransicionEstado(EstadoPropuesta.EN_REVISION, EstadoPropuesta.APROBADA)).toBe(true);
  });

  it('requiere comentario al rechazar una propuesta', () => {
    expect(() => validarTransicionEstado(EstadoPropuesta.EN_REVISION, EstadoPropuesta.RECHAZADA)).toThrow();
    expect(validarTransicionEstado(EstadoPropuesta.EN_REVISION, EstadoPropuesta.RECHAZADA, 'Motivo de rechazo')).toBe(true);
  });

  it('requiere comentario al observar una propuesta', () => {
    expect(() => validarTransicionEstado(EstadoPropuesta.EN_REVISION, EstadoPropuesta.OBSERVADA)).toThrow();
    expect(validarTransicionEstado(EstadoPropuesta.EN_REVISION, EstadoPropuesta.OBSERVADA, 'Falta articulado detallado')).toBe(true);
  });

  it('prohíbe transiciones ilegales directas', () => {
    expect(() => validarTransicionEstado(EstadoPropuesta.BORRADOR, EstadoPropuesta.APROBADA)).toThrow();
    expect(() => validarTransicionEstado(EstadoPropuesta.APROBADA, EstadoPropuesta.BORRADOR)).toThrow();
    expect(() => validarTransicionEstado(EstadoPropuesta.RECHAZADA, EstadoPropuesta.PENDIENTE)).toThrow();
  });
});
