import { NextResponse } from 'next/server';
import { propuestaService } from '@/services/propuesta.service';
import { crearPropuestaSchema } from '@/validators/propuesta.schema';
import { getToken } from 'next-auth/jwt';

export async function GET(req: Request) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const limit = parseInt(url.searchParams.get('limit') || '10', 10);
    const estado = url.searchParams.get('estado') || undefined;
    const busqueda = url.searchParams.get('busqueda') || undefined;

    const resultado = await propuestaService.listarPorUsuario(token.id as string, {
      page,
      limit,
      estado,
      busqueda,
    });

    return NextResponse.json(resultado);
  } catch (error) {
    console.error('Error al listar propuestas:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = crearPropuestaSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const nuevaPropuesta = await propuestaService.crear(token.id as string, parsed.data);
    return NextResponse.json(nuevaPropuesta, { status: 201 });
  } catch (error) {
    console.error('Error al crear propuesta:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
