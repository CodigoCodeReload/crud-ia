import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as argon2 from 'argon2';
import { registerSchema } from '@/validators/auth.schema';
import { auditoriaService } from '@/services/auditoria.service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos de registro inválidos', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { nombre, email, cedula, password } = parsed.data;

    const existingUser = await prisma.usuario.findFirst({
      where: {
        OR: [{ email }, { cedula }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'El correo electrónico o la cédula ya se encuentran registrados' },
        { status: 409 }
      );
    }

    const hashedPassword = await argon2.hash(password);

    const newUser = await prisma.usuario.create({
      data: {
        nombre,
        email,
        cedula,
        password: hashedPassword,
        rol: 'USUARIO',
        estado: 'ACTIVO',
      },
    });

    await auditoriaService.registrar({
      accion: 'REGISTRO_USUARIO',
      entidad: 'Usuario',
      entidadId: newUser.id,
      usuarioId: newUser.id,
    });

    return NextResponse.json(
      { message: 'Usuario registrado exitosamente', userId: newUser.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error en registro:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
