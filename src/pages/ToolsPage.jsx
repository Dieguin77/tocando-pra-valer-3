import { useRef, useState } from "react";
import { Timer, Guitar, Piano, ListMusic } from "lucide-react";
import CampoHarmonico from "../components/CampoHarmonico";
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
  {
    id: "escalas",
    name: "Escalas",
    titulo: "Escala e campo harmônico",
    Icon: ListMusic,
    dica: "O campo harmônico reúne os acordes formados só com as notas da escala.",
  },
];

export default function ToolsPage() {
  const [activeTool, setActiveTool] = useState("metronome");
  const areaRef = useRef(null);
  const atual = TOOLS.find((tool) => tool.id === activeTool);

  const escolher = (id) => {
    setActiveTool(id);
    requestAnimationFrame(() => areaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageTitle titulo="Ferramentas" />

      <div className="mb-8 grid grid-cols-4 gap-1 rounded-xl bg-faixa p-1">
        {TOOLS.map(({ id, name, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => escolher(id)}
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

      <section ref={areaRef} aria-labelledby="nome-da-ferramenta" className="scroll-mt-20">
        <h2 id="nome-da-ferramenta" className="mb-4 text-center text-2xl font-bold">
          {atual.titulo ?? atual.name}
        </h2>
        <div className="flex justify-center">
          {activeTool === "metronome" && <Metronome />}
          {activeTool === "tuner" && <Tuner />}
          {activeTool === "piano" && <VirtualPiano />}
          {activeTool === "escalas" && <CampoHarmonico />}
        </div>
        <p className="mx-auto mt-6 max-w-md text-center text-suave">{atual.dica}</p>
      </section>
    </div>
  );
}
