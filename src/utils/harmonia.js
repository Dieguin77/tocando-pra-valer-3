import { indiceDaNota } from "./musicLogic";

const LETRAS = ["C", "D", "E", "F", "G", "A", "B"];
const NOMES = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };

// Tônicas oferecidas, na grafia mais usada de cada tom
export const TONS = {
  maior: ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"],
  menor: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"],
};

const MODOS = {
  maior: {
    intervalos: [0, 2, 4, 5, 7, 9, 11],
    graus: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
    triades: ["", "m", "m", "", "", "m", "°"],
    tetrades: ["7M", "m7", "m7", "7M", "7", "m7", "m7(b5)"],
  },
  menor: {
    intervalos: [0, 2, 3, 5, 7, 8, 10],
    graus: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
    triades: ["m", "°", "", "m", "m", "", ""],
    tetrades: ["m7", "m7(b5)", "7M", "m7", "m7", "7M", "7"],
  },
};

export const nomeEmPortugues = (nota) => NOMES[nota[0]] + nota.slice(1);

// Cada grau usa a letra seguinte, por isso Fá maior tem Sib e não Lá#
export const montarEscala = (tonica, modo) =>
  MODOS[modo].intervalos.map((intervalo, grau) => {
    const letra = LETRAS[(LETRAS.indexOf(tonica[0]) + grau) % 7];
    const distancia = (indiceDaNota(tonica) + intervalo - indiceDaNota(letra) + 12) % 12;
    return letra + { 0: "", 1: "#", 2: "##", 10: "bb", 11: "b" }[distancia];
  });

export const campoHarmonico = (tonica, modo, comSetima) => {
  const { graus, triades, tetrades } = MODOS[modo];
  const tipos = comSetima ? tetrades : triades;
  return montarEscala(tonica, modo).map((nota, i) => ({ grau: graus[i], acorde: nota + tipos[i] }));
};
