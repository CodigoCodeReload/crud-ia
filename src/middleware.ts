import { NextResponse } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function withAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  const isAuth = !!token;
  const isAdmin = token?.role === 'ADMIN';
  const isUsuario = token?.role === 'USUARIO';

  if (pathname.startsWith('/admin')) {
    if (!isAuth) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL('/usuario/propuestas', req.url));
    }
  }

  if (pathname.startsWith('/usuario')) {
    if (!isAuth) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
    if (!isUsuario && !isAdmin) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
  }

  return NextResponse.next();
}

export async function middleware(req: NextRequest) {
  return withAuth(req);
}

export const config = {
  matcher: ['/admin/:path*', '/usuario/:path*'],
};
