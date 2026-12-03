import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';
import * as argon2 from 'argon2';
import { loginSchema } from '@/validators/auth.schema';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;

        const user = await prisma.usuario.findUnique({
          where: { email },
        });

        if (!user || user.estado !== 'ACTIVO') {
          return null;
        }

        const isValidPassword = await argon2.verify(user.password, password);
        if (!isValidPassword) {
          return null;
        }

        return {
          id: user.id,
          name: user.nombre,
          email: user.email,
          role: user.rol,
          estado: user.estado,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.estado = (user as any).estado;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).estado = token.estado;
      }
      return session;
    },
  },
};
