import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export function Layout() {
  const { pathname } = useLocation();
  const isExplorer = pathname === '/explorar';

  return (
    <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!isExplorer && <Footer />}
    </div>
  );
}
