import { Link } from "react-router-dom";
import logo from "../../assets/logooficial.png";

export default function Logo({ className = "h-5 min-[360px]:h-6 sm:h-7" }) {
  return (
    <Link to="/" aria-label="Ir para a página inicial" className="inline-block shrink-0">
      {/* A imagem tem fundo branco: no escuro, inverter e misturar apaga o fundo e mantém o azul, mais claro */}
      <img
        src={logo}
        alt="Tocando Pra Valer"
        className={`w-auto dark:invert dark:hue-rotate-180 dark:mix-blend-screen ${className}`}
      />
    </Link>
  );
}
