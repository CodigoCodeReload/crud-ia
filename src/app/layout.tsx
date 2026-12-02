import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/navbar';

export const metadata: Metadata = {
  title: 'Sistema de Gestión de Leyes de Paraguay',
  description: 'Portal oficial de gestión y consulta de leyes de la República del Paraguay',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">{children}</main>
        <footer className="border-t bg-white py-6 text-center text-sm text-slate-600">
          <p>© {new Date().getFullYear()} Sistema de Gestión de Leyes - Paraguay</p>
        </footer>
      </body>
    </html>
  );
}
