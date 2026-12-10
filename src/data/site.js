export const WHATSAPP = "5527999941669";

export const linkWhatsApp = (mensagem) =>
  `https://wa.me/${WHATSAPP}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
