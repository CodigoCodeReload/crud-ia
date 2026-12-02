import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { propuestaService } from '@/services/propuesta.service';
import { enviarPropuestaSchema } from '@/validators/propuesta.schema';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = await getToken({ req: req as any, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'ID de propuesta requerido' }, { status: 400 });
    }

    let comentario: string | undefined;
    try {
      const text = await req.text();
      if (text && text.trim().length > 0) {
        const body = JSON.parse(text);
        const parsed = enviarPropuestaSchema.safeParse(body);
        if (!parsed.success) {
          return NextResponse.json(
            { error: 'Datos de envío inválidos', details: parsed.error.format() },
            { status: 400 }
          );
        }
        comentario = parsed.data.comentario;
      }
    } catch {
      return NextResponse.json({ error: 'Formato de cuerpo JSON inválido' }, { status: 400 });
    }

    const propuestaActualizada = await propuestaService.enviar(
      id,
      token.id as string,
      comentario
    );

    return NextResponse.json(propuestaActualizada, { status: 200 });
  } catch (error: any) {
    console.error('Error al enviar propuesta:', error);
    const mensaje = error?.message || 'Error interno del servidor';
    if (mensaje.includes('No existe') || mensaje.includes('No encontrada')) {
      return NextResponse.json({ error: mensaje }, { status: 404 });
    }
    if (mensaje.includes('No posee') || mensaje.includes('No autorizado') || mensaje.includes('pertenece')) {
      return NextResponse.json({ error: mensaje }, { status: 403 });
    }
    return NextResponse.json({ error: mensaje }, { status: 400 });
  }
}
