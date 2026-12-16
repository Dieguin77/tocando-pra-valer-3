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

const LETRAS = ["C", "D", "E", "F", "G", "A", "B"];

// Aceita também E#, B#, Cb e Fb
export const indiceDaNota = (nota) => {
  const letra = LETRAS.indexOf(nota[0]);
  if (letra < 0) return -1;
  const acidente = { "#": 1, b: -1 }[nota[1]] ?? 0;
  return (notas.indexOf(LETRAS[letra]) + acidente + 12) % 12;
};

const mover = (nota, semitones) => (((indiceDaNota(nota) + semitones) % 12) + 12) % 12;

// Tons que se escrevem com bemóis, pela posição da tônica na escala cromática
const MAIORES_COM_BEMOL = [1, 3, 5, 8, 10]; // Db Eb F Ab Bb
const MENORES_COM_BEMOL = [0, 2, 3, 5, 7, 10]; // Cm Dm Ebm Fm Gm Bbm
// Em C, Am ou sem tom informado vale o mais comum nas cifras
const NOTAS_MISTAS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];

const grafiaDoTom = (tom, semitones) => {
  const partes = tom?.trim().match(/^([A-G][#b]?)(m(?!aj))?/);
  if (!partes) return NOTAS_MISTAS;

  const tonica = mover(partes[1], semitones);
  const menor = Boolean(partes[2]);
  if ((menor ? MENORES_COM_BEMOL : MAIORES_COM_BEMOL).includes(tonica)) return notasBemol;
  return tonica === (menor ? 9 : 0) ? NOTAS_MISTAS : notas;
};

// Quantas letras o baixo fica acima da fundamental, para cada distância em semitons
const GRAU_DO_BAIXO = [0, 1, 1, 2, 2, 3, null, 4, 5, 5, 6, 6];

// O baixo segue o nome do acorde: a terça de D é F#, mesmo num tom com bemóis
const grafarBaixo = (raiz, baixo, tabela) => {
  const grau = GRAU_DO_BAIXO[(baixo - indiceDaNota(raiz) + 12) % 12];
  if (grau === null) return tabela[baixo];

  const letra = LETRAS[(LETRAS.indexOf(raiz[0]) + grau) % 7];
  const nome = { 0: letra, 1: `${letra}#`, 11: `${letra}b` }[(baixo - indiceDaNota(letra) + 12) % 12];
  return nome && !["E#", "B#", "Cb", "Fb"].includes(nome) ? nome : tabela[baixo];
};

// Transpõe a fundamental e o baixo (G/B); o tom original decide entre sustenido e bemol
export const transposeChord = (chord, semitones, tom) => {
  const partes = chord.match(/^(\(?)([A-G][#b]?)(.*)$/);
  if (!partes || semitones % 12 === 0) return chord;

  const [, parentese, raiz, resto] = partes;
  const tabela = grafiaDoTom(tom, semitones);
  const novaRaiz = tabela[mover(raiz, semitones)];
  const novoResto = resto.replace(
    /\/([A-G][#b]?)/g,
    (_, baixo) => `/${grafarBaixo(novaRaiz, mover(baixo, semitones), tabela)}`
  );

  return parentese + novaRaiz + novoResto;
};

const transposeIfChord = (token, semitones, tom) => {
  const pontuacao = token.match(PONTUACAO_FINAL)?.[0] ?? "";
  const nucleo = token.slice(0, token.length - pontuacao.length);
  return isChord(nucleo) ? transposeChord(nucleo, semitones, tom) + pontuacao : token;
};

export const transposeText = (fullText, semitones, tom) => {
  if (semitones % 12 === 0) return fullText;

  return fullText
    .split("\n")
    .map((line) => {
      const comColchetes = line.replace(/\[([^\]]+)\]/g, (_, chord) => `[${transposeIfChord(chord, semitones, tom)}]`);
      return isChordLine(line)
        ? comColchetes.replace(/\S+/g, (token) => transposeIfChord(token, semitones, tom))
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
