import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const escuro = theme === 'dark';
  const Icone = escuro ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-linha text-texto hover:bg-faixa"
    >
      <Icone size={18} />
    </button>
  );
}
