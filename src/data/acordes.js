import { indiceDaNota } from "../utils/musicLogic";

// Casas da 6ª corda (mi grave) para a 1ª; -1 é corda que não se toca
const NOTAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Formas com pestana, escritas na casa zero (Mi e Lá abertos) e deslocadas até o tom
const FORMAS_MI = {
  "": [0, 2, 2, 1, 0, 0],
  m: [0, 2, 2, 0, 0, 0],
  7: [0, 2, 0, 1, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  maj7: [0, 2, 1, 1, 0, 0],
  sus4: [0, 2, 2, 2, 0, 0],
  "7sus4": [0, 2, 0, 2, 0, 0],
};

const FORMAS_LA = {
  "": [-1, 0, 2, 2, 2, 0],
  m: [-1, 0, 2, 2, 1, 0],
  7: [-1, 0, 2, 0, 2, 0],
  m7: [-1, 0, 2, 0, 1, 0],
  maj7: [-1, 0, 2, 1, 2, 0],
  sus2: [-1, 0, 2, 2, 0, 0],
  sus4: [-1, 0, 2, 2, 3, 0],
  "7sus4": [-1, 0, 2, 0, 3, 0],
};

// Posições abertas, mais fáceis que a pestana
const ABERTOS = {
  C: [-1, 3, 2, 0, 1, 0],
  C7: [-1, 3, 2, 3, 1, 0],
  Cmaj7: [-1, 3, 2, 0, 0, 0],
  D: [-1, -1, 0, 2, 3, 2],
  Dm: [-1, -1, 0, 2, 3, 1],
  D7: [-1, -1, 0, 2, 1, 2],
  Dm7: [-1, -1, 0, 2, 1, 1],
  Dmaj7: [-1, -1, 0, 2, 2, 2],
  Dsus2: [-1, -1, 0, 2, 3, 0],
  Dsus4: [-1, -1, 0, 2, 3, 3],
  D7sus4: [-1, -1, 0, 2, 1, 3],
  Eadd9: [0, 2, 4, 1, 0, 0],
  Fmaj7: [-1, -1, 3, 2, 1, 0],
  Fadd9: [-1, -1, 3, 2, 1, 3],
  G: [3, 2, 0, 0, 0, 3],
  G7: [3, 2, 0, 0, 0, 1],
  Gmaj7: [3, 2, 0, 0, 0, 2],
  Gadd9: [3, 2, 0, 2, 0, 3],
  Gsus4: [3, 3, 0, 0, 1, 3],
  Aadd9: [-1, 0, 2, 4, 2, 0],
  "A#add9": [-1, 1, 0, 3, 1, 1],
  B7: [-1, 2, 1, 2, 0, 2],
  Badd9: [-1, 2, 1, 4, 2, 2],
};

// Maior com a terça no baixo (G/B), na ordem das notas a partir de C
const BAIXO_NA_TERCA = [
  [0, 3, 2, 0, 1, 0],
  [-1, 8, 6, 6, 9, -1],
  [2, 0, 0, 2, 3, 2],
  [3, -1, 1, 3, 4, 3],
  [4, 2, 2, 1, 0, 0],
  [-1, 0, 3, 2, 1, 1],
  [-1, 1, 4, 3, 2, 2],
  [-1, 2, 0, 0, 0, 3],
  [-1, 3, 1, 1, 4, -1],
  [-1, 4, 2, 2, 2, 0],
  [-1, 5, 3, 3, 6, -1],
  [-1, 6, 4, 4, 7, -1],
];

// Menor com a sétima no baixo (Dm/C), na mesma ordem
const BAIXO_NA_SETIMA = [
  [-1, 1, 1, 0, 1, -1],
  [-1, 2, 2, 1, 2, -1],
  [-1, 3, 0, 2, 3, 1],
  [-1, 4, 4, 3, 4, -1],
  [-1, -1, 0, 0, 0, 0],
  [-1, 6, 6, 5, 6, -1],
  [0, -1, 2, 2, 2, 2],
  [1, -1, 0, 3, 3, 3],
  [2, -1, 1, 1, 0, -1],
  [3, 0, 2, 2, 1, 0],
  [4, -1, 3, 3, 2, -1],
  [-1, 0, 4, 4, 3, 2],
];

const SUFIXOS = {
  "": "",
  M: "",
  m: "m",
  min: "m",
  7: "7",
  m7: "m7",
  min7: "m7",
  maj7: "maj7",
  M7: "maj7",
  "7M": "maj7",
  "7+": "maj7",
  4: "sus4",
  sus: "sus4",
  sus4: "sus4",
  sus2: "sus2",
  "7sus": "7sus4",
  "7sus4": "7sus4",
  "7/4": "7sus4",
  "7(4)": "7sus4",
  add9: "add9",
  "(add9)": "add9",
  9: "9",
  5: "5",
  6: "6",
  m6: "m6",
  "°": "dim",
  "º": "dim",
  dim: "dim",
  "°7": "dim7",
  "º7": "dim7",
  dim7: "dim7",
  m7b5: "m7b5",
  "m7(b5)": "m7b5",
  "m7(5-)": "m7b5",
  "ø": "m7b5",
  aug: "aug",
  "+": "aug",
  "5+": "aug",
  "(#5)": "aug",
};

// Notas de cada tipo, em semitons acima da fundamental
const INTERVALOS = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  5: [0, 7],
  6: [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  7: [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  "7sus4": [0, 5, 7, 10],
  add9: [0, 4, 7, 2],
  9: [0, 4, 7, 10, 2],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  m7b5: [0, 3, 6, 10],
  aug: [0, 4, 8],
};

const CORDAS_SOLTAS = [4, 9, 2, 7, 11, 4];

// Pestana conta como um dedo só
const dedos = (frets) => {
  const presas = frets.filter((fret) => fret > 0);
  if (presas.length <= 4) return presas.length;

  const casa = Math.min(...presas);
  const inicio = frets.indexOf(casa);
  const fim = frets.lastIndexOf(casa);
  if (frets.slice(inicio, fim + 1).some((fret) => fret < casa)) return 5;
  return 1 + presas.filter((fret) => fret > casa).length;
};

// Procura no braço a posição mais fácil, com o baixo pedido na corda mais grave
const procurar = (raiz, tipo, baixo) => {
  const notasDoAcorde = INTERVALOS[tipo].map((intervalo) => (raiz + intervalo) % 12);
  const quinta = (raiz + 7) % 12;
  const podeFaltarQuinta = notasDoAcorde.length > 3 || (notasDoAcorde.length === 3 && baixo !== raiz);
  const obrigatorias = notasDoAcorde.filter((nota) => !(podeFaltarQuinta && nota === quinta));

  let melhor = null;
  let menorCusto = Infinity;

  for (let posicao = 1; posicao <= 9; posicao += 1) {
    const casas = [0, posicao, posicao + 1, posicao + 2, posicao + 3];
    const opcoes = CORDAS_SOLTAS.map((solta) => [
      -1,
      ...casas.filter((casa) => {
        const nota = (solta + casa) % 12;
        return notasDoAcorde.includes(nota) || nota === baixo;
      }),
    ]);

    const montarForma = (forma) => {
      if (forma.length < 6) {
        opcoes[forma.length].forEach((casa) => montarForma([...forma, casa]));
        return;
      }

      const tocadas = forma
        .map((casa, corda) => (casa < 0 ? null : { corda, nota: (CORDAS_SOLTAS[corda] + casa) % 12 }))
        .filter(Boolean);
      if (tocadas.length < (notasDoAcorde.length > 2 ? 4 : 3) || tocadas[0].nota !== baixo) return;
      // Baixo que não faz parte do acorde soa só na corda mais grave
      if (tocadas.slice(1).some(({ nota }) => !notasDoAcorde.includes(nota))) return;
      if (obrigatorias.some((nota) => !tocadas.some((t) => t.nota === nota))) return;

      // Só se aceita corda abafada no meio quando é a 5ª, logo acima do baixo na 6ª
      const abafadasNoMeio = forma
        .map((casa, corda) => (casa < 0 && corda > tocadas[0].corda && corda < tocadas.at(-1).corda ? corda : null))
        .filter((corda) => corda !== null);
      if (abafadasNoMeio.length > 1 || (abafadasNoMeio.length === 1 && abafadasNoMeio[0] !== 1)) return;

      const presas = forma.filter((casa) => casa > 0);
      const maior = Math.max(0, ...presas);
      if (presas.length && maior - Math.min(...presas) > 3) return;
      if (dedos(forma) > 4) return;

      const custo =
        maior * 2 +
        dedos(forma) -
        tocadas.length * 3 +
        abafadasNoMeio.length * 3 +
        (tocadas.some((t) => t.nota === quinta) ? 0 : 1) +
        (maior > 4 && forma.includes(0) ? 6 : 0);

      if (custo < menorCusto) {
        menorCusto = custo;
        melhor = forma;
      }
    };

    montarForma([]);
  }

  return melhor;
};

const deslocar = (forma, casa) => forma.map((fret) => (fret === -1 ? -1 : fret + casa));

const montar = (raiz, tipo) => {
  const aberto = ABERTOS[NOTAS[raiz] + tipo];
  if (aberto) return aberto;

  // add9 usa o desenho do C add9 deslocado
  if (tipo === "add9") return deslocar([-1, 3, 2, 0, 3, 0], raiz);

  const casaMi = (raiz + 8) % 12;
  const casaLa = (raiz + 3) % 12;
  const mi = FORMAS_MI[tipo];
  const la = FORMAS_LA[tipo];

  if (mi && (!la || casaMi <= casaLa)) return deslocar(mi, casaMi);
  return la ? deslocar(la, casaLa) : null;
};

// Devolve { frets } para o nome do acorde, ou null quando não há desenho
export default function buscarAcorde(nome) {
  const limpo = nome.startsWith("(") ? nome.replace(/^\(|\)$/g, "") : nome;
  const partes = limpo.match(/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/);
  if (!partes) return null;

  const [, nota, sufixo, baixo] = partes;
  const raiz = indiceDaNota(nota);
  const tipo = SUFIXOS[sufixo];
  if (raiz < 0 || tipo === undefined) return null;

  let frets;
  const intervalo = baixo ? (indiceDaNota(baixo) - raiz + 12) % 12 : 0;

  if (intervalo === 0) frets = montar(raiz, tipo);
  else if (tipo === "" && intervalo === 4) frets = BAIXO_NA_TERCA[raiz];
  else if ((tipo === "m" || tipo === "m7") && intervalo === 10) frets = BAIXO_NA_SETIMA[raiz];

  frets ??= procurar(raiz, tipo, (raiz + intervalo) % 12);

  return frets ? { frets } : null;
}
