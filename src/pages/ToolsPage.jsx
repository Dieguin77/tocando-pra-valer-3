import { useState } from "react";
import { Timer, Guitar, Piano } from "lucide-react";
import Metronome from "../components/Metronome";
import Tuner from "../components/Tuner";
import VirtualPiano from "../components/VirtualPiano";
import PageTitle from "../components/ui/PageTitle";

const TOOLS = [
  {
    id: "metronome",
    name: "Metrônomo",
    Icon: Timer,
    dica: "Comece devagar e aumente o andamento aos poucos.",
  },
  {
    id: "tuner",
    name: "Afinador",
    Icon: Guitar,
    dica: "Use num lugar silencioso e permita o acesso ao microfone.",
  },
  {
    id: "piano",
    name: "Piano",
    Icon: Piano,
    dica: "No teclado do computador: A, S, D, F, G, H, J, K nas teclas brancas e W, E, T, Y, U nas pretas.",
  },
];

export default function ToolsPage() {
  const [activeTool, setActiveTool] = useState("metronome");
  const atual = TOOLS.find((tool) => tool.id === activeTool);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageTitle titulo="Ferramentas" />

      <div className="mb-8 grid grid-cols-3 gap-1 rounded-xl bg-faixa p-1">
        {TOOLS.map(({ id, name, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTool(id)}
            aria-pressed={activeTool === id}
            className={`flex flex-col items-center justify-center gap-1 rounded-lg py-3 text-sm font-semibold sm:flex-row sm:gap-2 sm:text-base ${
              activeTool === id ? "bg-brand-blue text-white" : "text-texto hover:bg-fundo"
            }`}
          >
            <Icon size={20} />
            {name}
          </button>
        ))}
      </div>

      <div className="flex justify-center">
        {activeTool === "metronome" && <Metronome />}
        {activeTool === "tuner" && <Tuner />}
        {activeTool === "piano" && <VirtualPiano />}
      </div>

      <p className="mx-auto mt-6 max-w-md text-center text-suave">{atual.dica}</p>
    </div>
  );
}
