// src/contexts/ThemeContext.jsx
import { createContext, useState, useEffect, useContext, useMemo } from 'react';

const ThemeContext = createContext();

// Chave repetida no script de index.html
const CHAVE_TEMA = 'tpv-tema';

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem(CHAVE_TEMA) === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(CHAVE_TEMA, theme);
  }, [theme]);

  const contextValue = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((atual) => (atual === 'dark' ? 'light' : 'dark')),
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
