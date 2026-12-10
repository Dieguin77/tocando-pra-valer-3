import { Link } from "react-router-dom";

const VARIANTES = {
  primario: "bg-brand-blue text-white hover:bg-blue-600",
  contorno: "border border-linha text-texto hover:bg-faixa",
};

const TAMANHOS = {
  normal: "px-5 py-3",
  pequeno: "px-4 py-2 text-sm",
};

// Vira Link com `to`, link externo (nova aba) com `href` ou botão sem nenhum dos dois
export default function Button({ to, href, variante = "primario", tamanho = "normal", className = "", ...props }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTES[variante]} ${TAMANHOS[tamanho]} ${className}`;

  if (to) return <Link to={to} className={classes} {...props} />;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
