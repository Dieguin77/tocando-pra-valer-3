import buscarAcorde from "../data/acordes";
import ChordDiagram from "./ChordDiagram";

export default function Diagramas({ acordes }) {
  if (!acordes.length) return null;

  return (
    <section aria-labelledby="titulo-acordes" className="mb-8">
      <h2 id="titulo-acordes" className="mb-2 font-semibold">
        Acordes da música
      </h2>
      <ul className="flex gap-1 overflow-x-auto pb-2 sm:flex-wrap print:flex-wrap">
        {acordes.map((nome) => {
          const dados = buscarAcorde(nome);
          return (
            <li key={nome} className="flex w-20 shrink-0 break-inside-avoid flex-col items-center">
              <span className="font-bold text-acorde">{nome}</span>
              {dados ? (
                <ChordDiagram chordData={dados} escala={0.8} />
              ) : (
                <span className="mt-6 text-center text-xs text-suave">sem diagrama</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
