// Casas da 6ª corda (mi grave) para a 1ª; -1 é corda que não se toca
const NOTAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BEMOIS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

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
};

const indiceDa = (nota) => (NOTAS.includes(nota) ? NOTAS.indexOf(nota) : BEMOIS.indexOf(nota));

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
  const raiz = indiceDa(nota);
  const tipo = SUFIXOS[sufixo];
  if (raiz < 0 || tipo === undefined) return null;

  let frets;
  const intervalo = baixo ? (indiceDa(baixo) - raiz + 12) % 12 : 0;

  if (intervalo === 0) frets = montar(raiz, tipo);
  else if (tipo === "" && intervalo === 4) frets = BAIXO_NA_TERCA[raiz];
  else if ((tipo === "m" || tipo === "m7") && intervalo === 10) frets = BAIXO_NA_SETIMA[raiz];

  return frets ? { frets } : null;
}
