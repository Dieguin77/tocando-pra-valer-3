import { isChord, isChordLine } from "../utils/musicLogic";

const ENTRE_COLCHETES = /(\[[^\]]+\])/;
const COR_ACORDE = "font-bold text-acorde";

// "[C]" é acorde; "[Refrão]" é só um marcador e aparece como texto
const isAcordeEntreColchetes = (part) =>
  part.startsWith("[") && part.endsWith("]") && isChord(part.slice(1, -1));

const temAcordeEntreColchetes = (text) => text.split(ENTRE_COLCHETES).some(isAcordeEntreColchetes);

// Agrupa por palavra para a quebra de linha nunca separar um acorde da sua sílaba
const toWords = (line) =>
  line.split(/(\s+)/).filter(Boolean).map((word) => {
    const segments = [];
    let chord = "";

    word.split(ENTRE_COLCHETES).forEach((part) => {
      if (isAcordeEntreColchetes(part)) {
        if (chord) segments.push({ chord, text: "" });
        chord = part.slice(1, -1);
      } else if (part) {
        segments.push({ chord, text: part });
        chord = "";
      }
    });

    if (chord) segments.push({ chord, text: "" });
    return segments;
  });

export default function Cifra({ texto, tamanho = 18 }) {
  // Com os acordes em linha própria, o alinhamento exige fonte monoespaçada e nenhuma quebra
  const acordesAcimaDaLetra = !temAcordeEntreColchetes(texto);

  return (
    <div
      className={`overflow-x-auto pb-2 leading-relaxed ${acordesAcimaDaLetra ? "font-mono" : ""}`}
      // A fonte monoespaçada parece maior no mesmo tamanho
      style={{ fontSize: acordesAcimaDaLetra ? tamanho * 0.875 : tamanho }}
    >
      {texto.split("\n").map((line, lineIndex) => {
        if (!line.trim()) return <div key={lineIndex} className="h-5" />;

        if (!temAcordeEntreColchetes(line)) {
          return (
            <div
              key={lineIndex}
              className={`break-inside-avoid ${acordesAcimaDaLetra ? "whitespace-pre" : "whitespace-pre-wrap"} ${
                isChordLine(line) ? `break-after-avoid ${COR_ACORDE}` : ""
              }`}
            >
              {line}
            </div>
          );
        }

        return (
          <div key={lineIndex} className="flex break-inside-avoid flex-wrap items-end">
            {toWords(line).map((word, wordIndex) => (
              <span key={wordIndex} className="inline-flex items-end whitespace-pre">
                {word.map(({ chord, text }, segmentIndex) => (
                  <span key={segmentIndex} className="inline-flex flex-col">
                    {chord && <span className={`pr-1 text-[0.85em] ${COR_ACORDE}`}>{chord}</span>}
                    <span className="min-h-[1lh]">{text}</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
