import { prisma } from '@/lib/prisma';

interface RegistrarAuditoriaParams {
  accion: string;
  entidad: string;
  entidadId?: string;
  detalles?: any;
  ip?: string;
  usuarioId?: string;
}

export const auditoriaService = {
  async registrar({
    accion,
    entidad,
    entidadId,
    detalles,
    ip,
    usuarioId,
  }: RegistrarAuditoriaParams) {
    try {
      await prisma.auditoria.create({
        data: {
          accion,
          entidad,
          entidadId,
          detalles,
          ip,
          usuarioId,
        },
      });
    } catch (error) {
      console.error('Error al registrar auditoría:', error);
    }
  },
};
