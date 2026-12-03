import { prisma } from '@/lib/prisma';
import { auditoriaService } from '@/services/auditoria.service';
import { EstadoPropuesta, Camara, Prisma } from '@prisma/client';

export interface ArticuloInput {
  articulo: number;
  texto: string;
}

export interface CrearPropuestaInput {
  titulo: string;
  resumen: string;
  articulado: ArticuloInput[];
  camaraOrigen: Camara;
  categoriaId: string;
  archivoPdfUrl?: string | null;
}

export interface EditarPropuestaInput {
  titulo?: string;
  resumen?: string;
  articulado?: ArticuloInput[];
  camaraOrigen?: Camara;
  categoriaId?: string;
  archivoPdfUrl?: string | null;
}

export interface FiltrosListarPropuestas {
  estado?: EstadoPropuesta;
  busqueda?: string;
  page?: number;
  limit?: number;
}

export const propuestaService = {
  async crear(usuarioId: string, data: CrearPropuestaInput) {
    const propuesta = await prisma.propuestaLey.create({
      data: {
        titulo: data.titulo,
        resumen: data.resumen,
        articulado: data.articulado as unknown as Prisma.InputJsonValue,
        camaraOrigen: data.camaraOrigen,
        categoriaId: data.categoriaId,
        archivoPdfUrl: data.archivoPdfUrl ?? null,
        usuarioId,
        estado: EstadoPropuesta.BORRADOR,
        historiales: {
          create: {
            estadoNuevo: EstadoPropuesta.BORRADOR,
            usuarioId,
            comentario: 'Creación de borrador de propuesta de ley',
          },
        },
      },
      include: {
        categoria: true,
        usuario: { select: { id: true, nombre: true, email: true, cedula: true } },
        historiales: true,
      },
    });

    await auditoriaService.registrar({
      accion: 'CREAR_PROPUESTA',
      entidad: 'PropuestaLey',
      entidadId: propuesta.id,
      usuarioId,
      detalles: { titulo: propuesta.titulo, estado: propuesta.estado },
    });

    return propuesta;
  },

  async editar(id: string, usuarioId: string, data: EditarPropuestaInput) {
    const propuesta = await prisma.propuestaLey.findFirst({
      where: { id, deletedAt: null },
    });

    if (!propuesta) {
      throw new Error('Propuesta no encontrada');
    }

    if (propuesta.usuarioId !== usuarioId) {
      throw new Error('No posee autorizacion para editar esta propuesta');
    }

    if (
      propuesta.estado !== EstadoPropuesta.BORRADOR &&
      propuesta.estado !== EstadoPropuesta.OBSERVADA
    ) {
      throw new Error(
        `No se puede editar una propuesta en estado ${propuesta.estado}. Solo es posible en BORRADOR u OBSERVADA.`
      );
    }

    const propuestaActualizada = await prisma.propuestaLey.update({
      where: { id },
      data: {
        ...(data.titulo !== undefined && { titulo: data.titulo }),
        ...(data.resumen !== undefined && { resumen: data.resumen }),
        ...(data.articulado !== undefined && {
          articulado: data.articulado as unknown as Prisma.InputJsonValue,
        }),
        ...(data.camaraOrigen !== undefined && { camaraOrigen: data.camaraOrigen }),
        ...(data.categoriaId !== undefined && { categoriaId: data.categoriaId }),
        ...(data.archivoPdfUrl !== undefined && { archivoPdfUrl: data.archivoPdfUrl }),
      },
      include: {
        categoria: true,
        usuario: { select: { id: true, nombre: true, email: true, cedula: true } },
        historiales: { orderBy: { createdAt: 'desc' } },
      },
    });

    await auditoriaService.registrar({
      accion: 'EDITAR_PROPUESTA',
      entidad: 'PropuestaLey',
      entidadId: id,
      usuarioId,
      detalles: { camposActualizados: Object.keys(data) },
    });

    return propuestaActualizada;
  },

  async eliminarLogico(id: string, usuarioId: string) {
    const propuesta = await prisma.propuestaLey.findFirst({
      where: { id, deletedAt: null },
    });

    if (!propuesta) {
      throw new Error('Propuesta no encontrada');
    }

    if (propuesta.usuarioId !== usuarioId) {
      throw new Error('No posee autorizacion para eliminar esta propuesta');
    }

    if (
      propuesta.estado !== EstadoPropuesta.BORRADOR &&
      propuesta.estado !== EstadoPropuesta.OBSERVADA
    ) {
      throw new Error(
        `No se puede eliminar una propuesta en estado ${propuesta.estado}. Solo se permiten eliminaciones en BORRADOR u OBSERVADA.`
      );
    }

    const propuestaEliminada = await prisma.propuestaLey.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await auditoriaService.registrar({
      accion: 'ELIMINAR_PROPUESTA',
      entidad: 'PropuestaLey',
      entidadId: id,
      usuarioId,
      detalles: { titulo: propuesta.titulo, estado: propuesta.estado },
    });

    return propuestaEliminada;
  },

  async enviar(id: string, usuarioId: string, comentario?: string) {
    const propuesta = await prisma.propuestaLey.findFirst({
      where: { id, deletedAt: null },
    });

    if (!propuesta) {
      throw new Error('Propuesta no encontrada');
    }

    if (propuesta.usuarioId !== usuarioId) {
      throw new Error('No posee autorizacion para enviar esta propuesta');
    }

    if (
      propuesta.estado !== EstadoPropuesta.BORRADOR &&
      propuesta.estado !== EstadoPropuesta.OBSERVADA
    ) {
      throw new Error(
        `Transición no permitida: no se puede enviar a revisión una propuesta en estado ${propuesta.estado}`
      );
    }

    const estadoAnterior = propuesta.estado;

    const propuestaActualizada = await prisma.$transaction(async (tx) => {
      const actualizada = await tx.propuestaLey.update({
        where: { id },
        data: { estado: EstadoPropuesta.PENDIENTE },
        include: {
          categoria: true,
          usuario: { select: { id: true, nombre: true, email: true, cedula: true } },
          historiales: { orderBy: { createdAt: 'desc' } },
        },
      });

      await tx.historialEstado.create({
        data: {
          propuestaId: id,
          usuarioId,
          estadoAnterior,
          estadoNuevo: EstadoPropuesta.PENDIENTE,
          comentario: comentario || 'Envío de propuesta para revisión formal',
        },
      });

      return actualizada;
    });

    await auditoriaService.registrar({
      accion: 'ENVIAR_PROPUESTA',
      entidad: 'PropuestaLey',
      entidadId: id,
      usuarioId,
      detalles: { estadoAnterior, estadoNuevo: EstadoPropuesta.PENDIENTE, comentario },
    });

    return propuestaActualizada;
  },

  async obtenerPorId(id: string, usuarioId?: string, esAdmin = false) {
    const propuesta = await prisma.propuestaLey.findFirst({
      where: { id, deletedAt: null },
      include: {
        categoria: true,
        usuario: { select: { id: true, nombre: true, email: true, cedula: true } },
        historiales: {
          include: {
            usuario: { select: { id: true, nombre: true, rol: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!propuesta) {
      return null;
    }

    if (!esAdmin && usuarioId && propuesta.usuarioId !== usuarioId) {
      throw new Error('No posee permiso para acceder a esta propuesta');
    }

    return propuesta;
  },

  async listarPorUsuario(usuarioId: string, filtros?: FiltrosListarPropuestas) {
    const page = Math.max(1, filtros?.page || 1);
    const limit = Math.max(1, filtros?.limit || 10);
    const skip = (page - 1) * limit;

    const where: Prisma.PropuestaLeyWhereInput = {
      usuarioId,
      deletedAt: null,
      ...(filtros?.estado && { estado: filtros.estado }),
      ...(filtros?.busqueda && {
        OR: [
          { titulo: { contains: filtros.busqueda, mode: 'insensitive' } },
          { resumen: { contains: filtros.busqueda, mode: 'insensitive' } },
        ],
      }),
    };

    const [propuestas, total] = await Promise.all([
      prisma.propuestaLey.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          categoria: true,
          historiales: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
      }),
      prisma.propuestaLey.count({ where }),
    ]);

    return {
      propuestas,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },
};
