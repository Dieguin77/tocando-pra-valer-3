import { Link } from "react-router-dom";
import { Instagram, MessageCircle, Youtube } from "lucide-react";
import { INSTAGRAM, MENU, YOUTUBE, linkWhatsApp } from "../../data/site";
import Logo from "./Logo";

const CONTATOS = [
  { href: linkWhatsApp(), rotulo: "WhatsApp", Icone: MessageCircle },
  { href: INSTAGRAM, rotulo: "Instagram", Icone: Instagram },
  { href: YOUTUBE, rotulo: "YouTube", Icone: Youtube },
];

export default function Footer() {
  return (
    <footer className="border-t border-linha print:hidden">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <Logo className="h-7" />

          <nav aria-label="Rodapé" className="flex flex-col gap-2">
            {MENU.map(({ to, rotulo }) => (
              <Link key={to} to={to} className="text-suave hover:text-acorde">
                {rotulo}
              </Link>
            ))}
          </nav>

          <ul className="flex flex-col gap-2">
            {CONTATOS.map(({ href, rotulo, Icone }) => (
              <li key={rotulo}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-suave hover:text-acorde"
                >
                  <Icone size={18} /> {rotulo}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 text-sm text-suave">
          © {new Date().getFullYear()} Tocando Pra Valer. Feito por{" "}
          <a href="https://diegodev.dev.br" target="_blank" rel="noopener noreferrer" className="text-acorde underline">
            Diego Batista
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
