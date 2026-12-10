import { paraAcordesAcima } from "./musicLogic";

export const montarTxt = ({ titulo, artista, compositores, tom, texto, endereco }) =>
  [
    titulo,
    artista || null,
    compositores ? `Composição: ${compositores}` : null,
    tom ? `Tom: ${tom}` : null,
    "",
    paraAcordesAcima(texto),
    "",
    "Cifra do site Tocando Pra Valer",
    endereco || null,
  ]
    .filter((linha) => linha !== null)
    .join("\n");

const nomeDeArquivo = (titulo) =>
  titulo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "cifra";

export const baixarTxt = (cifra) => {
  const blob = new Blob([montarTxt(cifra)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${nomeDeArquivo(cifra.titulo)}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
