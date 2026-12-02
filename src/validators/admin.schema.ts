import { z } from 'zod';

export const categoriaSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  descripcion: z.string().optional(),
});

export const actualizarUsuarioSchema = z.object({
  rol: z.enum(['USUARIO', 'ADMIN']).optional(),
  estado: z.enum(['ACTIVO', 'INACTIVO']).optional(),
});
