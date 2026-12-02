import { NextResponse } from 'next/server';
import { adminService } from '@/services/admin.service';
import { actualizarUsuarioSchema } from '@/validators/admin.schema';
import { getToken } from 'next-auth/jwt';

export async function GET(req: Request) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const url = new URL(req.url);
    const rol = url.searchParams.get('rol') || undefined;
    const estado = url.searchParams.get('estado') || undefined;
    const busqueda = url.searchParams.get('busqueda') || undefined;

    const usuarios = await adminService.listarUsuarios({ rol, estado, busqueda });
    return NextResponse.json(usuarios);
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const { id, ...resto } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID de usuario requerido' }, { status: 400 });
    }

    const parsed = actualizarUsuarioSchema.safeParse(resto);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos', details: parsed.error.format() }, { status: 400 });
    }

    const usuarioActualizado = await adminService.actualizarUsuario(id, parsed.data, token.id as string);
    return NextResponse.json(usuarioActualizado);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
