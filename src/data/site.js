export const WHATSAPP = "5527999941669";

export const linkWhatsApp = (mensagem) =>
  `https://wa.me/${WHATSAPP}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;

export const MENSAGEM_AULAS = "Olá! Vi o site Tocando Pra Valer e quero saber sobre as aulas.";

export const INSTAGRAM = "https://www.instagram.com/tocandopravaler";
export const YOUTUBE = "https://www.youtube.com/@TocandoPraValer";

export const MENU = [
  { to: "/musicas", rotulo: "Cifras" },
  { to: "/ferramentas", rotulo: "Ferramentas" },
  { to: "/busca-global", rotulo: "Buscar letras" },
  { to: "/upload", rotulo: "Enviar cifra" },
];
