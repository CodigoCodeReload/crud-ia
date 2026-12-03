import { prisma } from '@/lib/prisma';
import { auditoriaService } from '@/services/auditoria.service';

export const adminService = {
  async obtenerDashboardStats() {
    const [totalPropuestas, totalLeyesAprobadas, totalUsuarios, propuestasPendientes] = await Promise.all([
      prisma.propuestaLey.count({ where: { deletedAt: null } }),
      prisma.propuestaLey.count({ where: { estado: 'APROBADA', deletedAt: null } }),
      prisma.usuario.count(),
      prisma.propuestaLey.count({ where: { estado: 'PENDIENTE', deletedAt: null } }),
    ]);

    return {
      totalPropuestas,
      totalLeyesAprobadas,
      totalUsuarios,
      propuestasPendientes,
    };
  },

  async listarCategorias() {
    return await prisma.categoria.findMany({
      include: {
        _count: {
          select: { propuestas: true },
        },
      },
      orderBy: { nombre: 'asc' },
    });
  },

  async crearCategoria(data: { nombre: string; descripcion?: string }, usuarioId?: string) {
    const categoria = await prisma.categoria.create({
      data,
    });

    await auditoriaService.registrar({
      accion: 'CREAR_CATEGORIA',
      entidad: 'Categoria',
      entidadId: categoria.id,
      usuarioId,
    });

    return categoria;
  },

  async listarUsuarios(filtro?: { rol?: string; estado?: string; busqueda?: string }) {
    const where: any = {};
    if (filtro?.rol) where.rol = filtro.rol;
    if (filtro?.estado) where.estado = filtro.estado;
    if (filtro?.busqueda) {
      where.OR = [
        { nombre: { contains: filtro.busqueda, mode: 'insensitive' } },
        { email: { contains: filtro.busqueda, mode: 'insensitive' } },
        { cedula: { contains: filtro.busqueda, mode: 'insensitive' } },
      ];
    }

    return await prisma.usuario.findMany({
      where,
      select: {
        id: true,
        nombre: true,
        email: true,
        cedula: true,
        rol: true,
        estado: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async actualizarUsuario(id: string, data: { rol?: any; estado?: any }, adminId?: string) {
    const usuario = await prisma.usuario.update({
      where: { id },
      data,
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        estado: true,
      },
    });

    await auditoriaService.registrar({
      accion: 'ACTUALIZAR_USUARIO',
      entidad: 'Usuario',
      entidadId: id,
      detalles: data,
      usuarioId: adminId,
    });

    return usuario;
  },

  async listarAuditoria(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [total, items] = await Promise.all([
      prisma.auditoria.count(),
      prisma.auditoria.findMany({
        skip,
        take: limit,
        include: {
          usuario: {
            select: { id: true, nombre: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },
};
