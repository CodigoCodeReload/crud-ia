import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { propuestaService } from '@/services/propuesta.service';
import { editarPropuestaSchema } from '@/validators/propuesta.schema';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = await getToken({ req: req as any, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const esAdmin = token.role === 'ADMIN';
    const propuesta = await propuestaService.obtenerPorId(params.id, token.id as string, esAdmin);

    if (!propuesta) {
      return NextResponse.json({ error: 'Propuesta no encontrada o acceso denegado' }, { status: 404 });
    }

    return NextResponse.json(propuesta);
  } catch (error: any) {
    console.error('Error al obtener la propuesta:', error);
    return NextResponse.json(
      { error: error.message || 'Error interno del servidor' },
      { status: error.status || 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = await getToken({ req: req as any, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = editarPropuestaSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos de propuesta inválidos', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const propuestaActualizada = await propuestaService.editar(
      params.id,
      token.id as string,
      parsed.data
    );

    return NextResponse.json(propuestaActualizada);
  } catch (error: any) {
    console.error('Error al editar la propuesta:', error);
    return NextResponse.json(
      { error: error.message || 'Error al actualizar la propuesta' },
      { status: error.status || 400 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = await getToken({ req: req as any, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const resultado = await propuestaService.eliminarLogico(params.id, token.id as string);
    return NextResponse.json(resultado);
  } catch (error: any) {
    console.error('Error al eliminar la propuesta:', error);
    return NextResponse.json(
      { error: error.message || 'Error al eliminar la propuesta' },
      { status: error.status || 400 }
    );
  }
}
