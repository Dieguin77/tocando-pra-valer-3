import { useEffect, useState } from "react";

export const VELOCIDADES = [
  { rotulo: "Lenta", pixelsPorSegundo: 12 },
  { rotulo: "Média", pixelsPorSegundo: 24 },
  { rotulo: "Rápida", pixelsPorSegundo: 40 },
];

// Rola a página sozinha até o fim do elemento aparecer, para tocar sem tirar as mãos do instrumento
export function useRolagem(fimRef) {
  const [rolando, setRolando] = useState(false);
  const [velocidade, setVelocidade] = useState(1);

  // Sem isto o celular apaga a tela no meio da música
  useEffect(() => {
    if (!rolando || !navigator.wakeLock) return undefined;

    const pedido = navigator.wakeLock.request("screen").catch(() => null);
    return () => {
      pedido.then((trava) => trava?.release());
    };
  }, [rolando]);

  useEffect(() => {
    if (!rolando) return undefined;

    let quadro;
    let anterior = performance.now();
    let resto = 0;

    const passo = (agora) => {
      resto += ((agora - anterior) / 1000) * VELOCIDADES[velocidade].pixelsPorSegundo;
      anterior = agora;

      const pixels = Math.floor(resto);
      if (pixels > 0) {
        window.scrollBy(0, pixels);
        resto -= pixels;
      }

      const fim = fimRef.current?.getBoundingClientRect().bottom ?? 0;
      const fimDaPagina = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      if (fim <= window.innerHeight * 0.6 || fimDaPagina) {
        setRolando(false);
        return;
      }
      quadro = requestAnimationFrame(passo);
    };

    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [rolando, velocidade, fimRef]);

  return { rolando, setRolando, velocidade, setVelocidade };
}
