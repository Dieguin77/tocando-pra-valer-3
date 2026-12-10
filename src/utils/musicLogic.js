const notas = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const notasBemol = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

const ACORDE = /^\(?[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|[#b°º+-]|\d|\([^()\s]*\))*(?:\/(?:[A-G][#b]?|[#b]?\d+[#b+-]?))*\)?$/;

// Anotações que acompanham acordes: "[Intro]", "(2 vezes)", "(bis)"
const ANOTACAO = /\[[^\]]*\]|\(\s*(?:\d+\s*(?:x|vezes)|x\s*\d+|bis)\s*\)/gi;

// Palavras e sinais soltos de uma linha de acordes: "Intro", "Refrão:", "|", "2x", "N.C."
const MARCA = /^(?:[()|%.…–-]+|\d+x|x\d+|n\.?c\.?|intro|introdução|solo|refrão|ponte|final|riff|.*:)$/i;

const PONTUACAO_FINAL = /[.,;…]+$/;

export const isChord = (token) => ACORDE.test(token);

// Só é linha de acordes se, tirando anotações e marcas, tudo for acorde: "E agora" é letra
export const isChordLine = (line) => {
  const tokens = line
    .replace(ANOTACAO, " ")
    .split(/\s+/)
    .filter((token) => token && !MARCA.test(token));

  return tokens.length > 0 && tokens.every((token) => isChord(token.replace(PONTUACAO_FINAL, "")));
};

const transposeNote = (note, semitones) => {
  let index = notas.indexOf(note);
  if (index === -1) index = notasBemol.indexOf(note);
  if (index === -1) return note;
  return notas[(((index + semitones) % 12) + 12) % 12];
};

// Transpõe a fundamental e o baixo (G/B), sempre grafando com sustenidos
export const transposeChord = (chord, semitones) =>
  chord.replace(/(^\(?|\/)([A-G][#b]?)/g, (_, prefix, note) => prefix + transposeNote(note, semitones));

const transposeIfChord = (token, semitones) => {
  const pontuacao = token.match(PONTUACAO_FINAL)?.[0] ?? "";
  const nucleo = token.slice(0, token.length - pontuacao.length);
  return isChord(nucleo) ? transposeChord(nucleo, semitones) + pontuacao : token;
};

export const transposeText = (fullText, semitones) => {
  if (semitones === 0) return fullText;

  return fullText
    .split("\n")
    .map((line) => {
      const comColchetes = line.replace(/\[([^\]]+)\]/g, (_, chord) => `[${transposeIfChord(chord, semitones)}]`);
      return isChordLine(line)
        ? comColchetes.replace(/\S+/g, (token) => transposeIfChord(token, semitones))
        : comColchetes;
    })
    .join("\n");
};

const ENTRE_COLCHETES = /\[([^\]]+)\]/g;

const temAcordeEntreColchetes = (linha) => [...linha.matchAll(ENTRE_COLCHETES)].some(([, dentro]) => isChord(dentro));

// Acordes do texto, sem repetir, na ordem em que aparecem
export const extrairAcordes = (texto) => {
  const acordes = new Set();

  texto.split("\n").forEach((linha) => {
    for (const [, dentro] of linha.matchAll(ENTRE_COLCHETES)) {
      if (isChord(dentro)) acordes.add(dentro);
    }

    if (isChordLine(linha)) {
      linha
        .replace(ANOTACAO, " ")
        .split(/\s+/)
        .map((token) => token.replace(PONTUACAO_FINAL, ""))
        .filter(isChord)
        .forEach((acorde) => acordes.add(acorde));
    }
  });

  return [...acordes];
};

// "[C]Graça" vira o acorde numa linha e a letra na linha de baixo, sem partir palavras
export const paraAcordesAcima = (texto) =>
  texto
    .split("\n")
    .map((linha) => {
      if (!temAcordeEntreColchetes(linha)) return linha;

      let acordes = "";
      let letra = "";
      linha.split(/(\[[^\]]+\])/).forEach((parte) => {
        if (parte.startsWith("[") && parte.endsWith("]") && isChord(parte.slice(1, -1))) {
          const posicao = Math.max(letra.length, acordes ? acordes.length + 1 : 0);
          acordes = acordes.padEnd(posicao) + parte.slice(1, -1);
        } else {
          letra += parte;
        }
      });

      return letra.trim() ? `${acordes}\n${letra}` : acordes;
    })
    .join("\n");
