import { useState } from "react";
import buscarAcorde from "../data/acordes";
import { TONS, campoHarmonico, montarEscala, nomeEmPortugues } from "../utils/harmonia";
import ChordDiagram from "./ChordDiagram";

const MODOS = [
  { id: "maior", rotulo: "Maior" },
  { id: "menor", rotulo: "Menor" },
];

export default function CampoHarmonico() {
  const [posicao, setPosicao] = useState(0);
  const [modo, setModo] = useState("maior");
  const [comSetima, setComSetima] = useState(false);
  const tonica = TONS[modo][posicao];

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <label className="flex items-center gap-2 font-semibold">
          Tom
          <select
            value={posicao}
            onChange={(e) => setPosicao(Number(e.target.value))}
            className="rounded-lg border border-linha bg-fundo px-3 py-2 text-texto"
          >
            {TONS[modo].map((nome, i) => (
              <option key={nome} value={i}>
                {nome} ({nomeEmPortugues(nome)})
              </option>
            ))}
          </select>
        </label>

        <div className="flex gap-1" role="group" aria-label="Modo">
          {MODOS.map(({ id, rotulo }) => (
            <button
              key={id}
              type="button"
              onClick={() => setModo(id)}
              aria-pressed={modo === id}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                modo === id ? "bg-brand-blue text-white" : "border border-linha hover:bg-faixa"
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={comSetima}
            onChange={(e) => setComSetima(e.target.checked)}
            className="h-5 w-5 accent-blue-500"
          />
          Com sétima
        </label>
      </div>

      <h3 className="mb-2 mt-8 font-semibold">Escala</h3>
      <ol className="grid grid-cols-7 gap-1 text-center">
        {montarEscala(tonica, modo).map((nota) => (
          <li key={nota} className="rounded-lg bg-faixa py-2">
            <span className="block text-lg font-bold">{nota}</span>
            <span className="block text-xs text-suave">{nomeEmPortugues(nota)}</span>
          </li>
        ))}
      </ol>

      <h3 className="mb-2 mt-8 font-semibold">Campo harmônico</h3>
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
        {campoHarmonico(tonica, modo, comSetima).map(({ grau, acorde }) => {
          const desenho = buscarAcorde(acorde);
          return (
            <li key={grau} className="flex flex-col items-center rounded-lg border border-linha py-2">
              <span className="text-xs text-suave">{grau}</span>
              <span className="font-bold text-acorde">{acorde}</span>
              {desenho && <ChordDiagram chordData={desenho} escala={0.8} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
