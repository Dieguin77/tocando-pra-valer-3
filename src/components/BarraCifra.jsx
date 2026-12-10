import { ChevronsDown, Download, Minus, Pause, Plus, Printer } from "lucide-react";
import { VELOCIDADES } from "../hooks/useRolagem";

const BASE =
  "flex h-11 items-center justify-center rounded-lg border border-linha bg-fundo text-texto hover:text-acorde disabled:opacity-40";
const BOTAO = `${BASE} min-w-8 sm:min-w-11`;

function BotaoComRotulo({ Icone, rotulo, ...props }) {
  return (
    <button type="button" className={`${BASE} min-w-11 flex-col px-0.5 text-[11px] sm:min-w-16 sm:text-xs`} {...props}>
      <Icone size={18} />
      {rotulo}
    </button>
  );
}

export default function BarraCifra({ tom, onTom, tamanho, onTamanho, limites, rolagem, onImprimir, onBaixar }) {
  const { rolando, setRolando, velocidade, setVelocidade } = rolagem;

  return (
    <div className="sticky bottom-0 z-40 -mx-4 mt-6 border-t border-linha bg-faixa px-2 py-2 sm:mx-0 sm:rounded-t-xl sm:border-x print:hidden">
      {rolando && (
        <div className="mb-2 flex items-center justify-center gap-1 text-sm" role="group" aria-label="Velocidade da rolagem">
          {VELOCIDADES.map(({ rotulo }, indice) => (
            <button
              key={rotulo}
              type="button"
              onClick={() => setVelocidade(indice)}
              aria-pressed={velocidade === indice}
              className={`rounded-lg px-3 py-1 font-semibold ${velocidade === indice ? "bg-brand-blue text-white" : "text-texto"}`}
            >
              {rotulo}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-4">
        <div className="flex items-center" role="group" aria-label="Tom">
          <button type="button" className={BOTAO} onClick={() => onTom(-1)} aria-label="Descer meio tom">
            <Minus size={16} />
          </button>
          <span className="min-w-9 text-center leading-tight sm:min-w-11" aria-live="polite">
            <span className="block text-xs text-suave">Tom</span>
            <strong>{tom || "?"}</strong>
          </span>
          <button type="button" className={BOTAO} onClick={() => onTom(1)} aria-label="Subir meio tom">
            <Plus size={16} />
          </button>
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Tamanho da letra">
          <button
            type="button"
            className={`${BOTAO} text-sm font-bold`}
            onClick={() => onTamanho(-1)}
            disabled={tamanho <= limites[0]}
            aria-label="Diminuir a letra"
          >
            A−
          </button>
          <button
            type="button"
            className={`${BOTAO} text-lg font-bold`}
            onClick={() => onTamanho(1)}
            disabled={tamanho >= limites[1]}
            aria-label="Aumentar a letra"
          >
            A+
          </button>
        </div>

        <div className="flex items-center gap-1">
          <BotaoComRotulo
            Icone={rolando ? Pause : ChevronsDown}
            rotulo={rolando ? "Parar" : "Rolar"}
            onClick={() => setRolando(!rolando)}
          />
          <BotaoComRotulo Icone={Printer} rotulo="Imprimir" onClick={onImprimir} />
          <BotaoComRotulo Icone={Download} rotulo="Baixar" onClick={onBaixar} />
        </div>
      </div>
    </div>
  );
}
