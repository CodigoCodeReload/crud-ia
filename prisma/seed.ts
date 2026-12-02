import { PrismaClient, Rol, EstadoUsuario, Camara, EstadoPropuesta } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  await prisma.auditoria.deleteMany();
  await prisma.historialEstado.deleteMany();
  await prisma.propuestaLey.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.usuario.deleteMany();

  const hashedPassword = await argon2.hash('Password123*');

  const admin = await prisma.usuario.create({
    data: {
      nombre: 'Administrador General',
      email: 'admin@leyes.gov.py',
      cedula: '1234567',
      password: hashedPassword,
      rol: Rol.ADMIN,
      estado: EstadoUsuario.ACTIVO,
    },
  });

  const ciudadano = await prisma.usuario.create({
    data: {
      nombre: 'Juan Pérez Ciudadano',
      email: 'juan.perez@gmail.com',
      cedula: '3892104',
      password: hashedPassword,
      rol: Rol.USUARIO,
      estado: EstadoUsuario.ACTIVO,
    },
  });

  const catCivil = await prisma.categoria.create({
    data: {
      nombre: 'Derecho Civil y Comercial',
      descripcion: 'Leyes relativas a contratos, personas y comercio.',
    },
  });

  const catDigital = await prisma.categoria.create({
    data: {
      nombre: 'Innovación y Tecnología',
      descripcion: 'Normas sobre comercio electrónico, ciberseguridad y transformación digital.',
    },
  });

  const propuesta = await prisma.propuestaLey.create({
    data: {
      titulo: 'Ley de Comercio Electrónico Seguro',
      resumen: 'Propuesta para regular las transacciones digitales y proteger al consumidor en Paraguay.',
      articulado: [
        { articulo: 1, texto: 'La presente ley regula el comercio electrónico en todo el territorio nacional.' },
        { articulo: 2, texto: 'Todo proveedor digital debe garantizar pasarelas de pago seguras y transparentes.' }
      ],
      camaraOrigen: Camara.DIPUTADOS,
      estado: EstadoPropuesta.APROBADA,
      numeroLey: 7123,
      anioLey: 2024,
      usuarioId: ciudadano.id,
      categoriaId: catDigital.id,
      historiales: {
        create: [
          {
            estadoNuevo: EstadoPropuesta.BORRADOR,
            usuarioId: ciudadano.id,
            comentario: 'Creación de borrador',
          },
          {
            estadoAnterior: EstadoPropuesta.BORRADOR,
            estadoNuevo: EstadoPropuesta.APROBADA,
            usuarioId: admin.id,
            comentario: 'Aprobado directamente por el administrador',
          }
        ]
      }
    },
  });

  console.log({ admin, ciudadano, catCivil, catDigital, propuesta });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
