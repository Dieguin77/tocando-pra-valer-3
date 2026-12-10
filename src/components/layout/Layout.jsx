import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

const Carregando = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3" role="status" aria-live="polite">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-linha border-t-acorde" />
    <span className="text-sm text-suave">Carregando…</span>
  </div>
);

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col print:min-h-0">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<Carregando />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
