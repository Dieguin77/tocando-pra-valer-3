import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Menu, MessageCircle, X } from "lucide-react";
import { MENSAGEM_AULAS, MENU, linkWhatsApp } from "../../data/site";
import { useClickOutside } from "../../hooks/useClickOutside";
import ThemeToggle from "../ThemeToggle";
import Button from "../ui/Button";
import Logo from "./Logo";

const classesDoLink = ({ isActive }) =>
  `rounded-lg px-3 py-2 ${isActive ? "bg-faixa font-semibold text-acorde" : "text-texto hover:bg-faixa"}`;

function BotaoAulas({ className = "" }) {
  return (
    <Button href={linkWhatsApp(MENSAGEM_AULAS)} tamanho="pequeno" className={`h-10 whitespace-nowrap ${className}`}>
      <MessageCircle size={18} /> Quero aulas
    </Button>
  );
}

export default function Header() {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useClickOutside(ref, () => setAberto(false));

  useEffect(() => setAberto(false), [pathname]);

  useEffect(() => {
    if (!aberto) return undefined;
    const fecharComEsc = (e) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [aberto]);

  return (
    <header ref={ref} className="sticky top-0 z-50 border-b border-linha bg-fundo print:hidden">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Logo />

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {MENU.map(({ to, rotulo }) => (
            <NavLink key={to} to={to} className={classesDoLink}>
              {rotulo}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:block">
            <BotaoAulas />
          </div>
          <button
            type="button"
            onClick={() => setAberto((v) => !v)}
            aria-expanded={aberto}
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-linha text-texto hover:bg-faixa lg:hidden"
          >
            {aberto ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {aberto && (
        <nav aria-label="Principal" className="flex flex-col gap-1 border-t border-linha px-4 py-3 lg:hidden">
          {MENU.map(({ to, rotulo }) => (
            <NavLink key={to} to={to} className={classesDoLink} onClick={() => setAberto(false)}>
              {rotulo}
            </NavLink>
          ))}
          <div className="mt-2 sm:hidden">
            <BotaoAulas className="w-full" />
          </div>
        </nav>
      )}
    </header>
  );
}
