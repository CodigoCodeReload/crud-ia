import { z } from 'zod';

export const articuloSchema = z.object({
  articulo: z
    .number({ required_error: 'El número de artículo es requerido' })
    .int('El número de artículo debe ser un entero')
    .min(1, 'El número de artículo debe ser mayor o igual a 1'),
  texto: z
    .string({ required_error: 'El texto del artículo es requerido' })
    .min(1, 'El texto del artículo no puede estar vacío'),
});

export const crearPropuestaSchema = z.object({
  titulo: z
    .string({ required_error: 'El título es obligatorio' })
    .min(5, 'El título debe tener al menos 5 caracteres')
    .max(255, 'El título no puede exceder 255 caracteres'),
  resumen: z
    .string({ required_error: 'El resumen es obligatorio' })
    .min(10, 'El resumen debe tener al menos 10 caracteres'),
  articulado: z
    .array(articuloSchema)
    .min(1, 'Debe incluir al menos un artículo en la propuesta'),
  camaraOrigen: z.enum(['SENADORES', 'DIPUTADOS'], {
    errorMap: () => ({ message: 'Debe seleccionar una cámara de origen válida (SENADORES o DIPUTADOS)' }),
  }),
  categoriaId: z
    .string({ required_error: 'La categoría es obligatoria' })
    .uuid('ID de categoría inválido'),
  archivoPdfUrl: z.string().optional().nullable(),
});

export const editarPropuestaSchema = crearPropuestaSchema.partial();

export const enviarPropuestaSchema = z.object({
  comentario: z.string().optional(),
});

export type Articulo = z.infer<typeof articuloSchema>;
export type CrearPropuestaInput = z.infer<typeof crearPropuestaSchema>;
export type EditarPropuestaInput = z.infer<typeof editarPropuestaSchema>;
export type EnviarPropuestaInput = z.infer<typeof enviarPropuestaSchema>;
