import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import ChordDiagram from "../components/ChordDiagram";
import Cifra from "../components/Cifra";
import chordsDB from "../data/chords-db";
import { musicas } from "../data/musicas";
import { getCifrasPublicadas } from "../services/cifrasService";
import { transposeChord, transposeText } from "../utils/musicLogic";

const BOTAO_TOM =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:text-gray-300 dark:hover:text-sky-400";

// A key remonta a página a cada música, para o tom escolhido não passar de uma para outra
export default function Song() {
  const { id } = useParams();
  return <SongView key={id} id={id} />;
}

function SongView({ id }) {
  const [semitones, setSemitones] = useState(0);

  const songData = useMemo(() => {
    const parsedId = Number.parseInt(id, 10);

    if (!Number.isNaN(parsedId)) {
      const found = musicas.find((m) => m.id === parsedId);
      if (found) return found;
    }

    return getCifrasPublicadas().find((c) => c.id === id) || null;
  }, [id]);

  if (!songData) {
    return <div className="text-center p-10 text-gray-500">Música não encontrada!</div>;
  }

  const tom = songData.tom && semitones ? transposeChord(songData.tom, semitones) : songData.tom;
  // O dicionário de acordes só tem sustenidos, e transposeChord converte os bemóis
  const acordeDoTom = songData.tom && chordsDB[transposeChord(songData.tom, semitones)];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <Link
          to="/musicas"
          className="inline-flex items-center text-gray-500 hover:text-blue-500 transition-colors mb-8 dark:text-gray-400 dark:hover:text-sky-400"
        >
          <ArrowLeft size={18} className="mr-2" />
          Voltar para Cifras
        </Link>

        <div className="mb-8 pb-6 border-b border-gray-100 dark:border-slate-800">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 dark:text-gray-100">
            {songData.titulo}
          </h1>
          <p className="text-lg text-gray-500 mb-4 dark:text-gray-400">{songData.artista}</p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={BOTAO_TOM}
              onClick={() => setSemitones((s) => (s - 1) % 12)}
              aria-label="Descer meio tom"
            >
              <Minus size={16} />
            </button>
            <span
              className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm font-medium dark:bg-slate-800 dark:text-sky-400"
              aria-live="polite"
            >
              Tom: {tom || "Original"}
            </span>
            <button
              type="button"
              className={BOTAO_TOM}
              onClick={() => setSemitones((s) => (s + 1) % 12)}
              aria-label="Subir meio tom"
            >
              <Plus size={16} />
            </button>
            {semitones !== 0 && (
              <button
                type="button"
                className="text-sm text-gray-500 underline dark:text-gray-400"
                onClick={() => setSemitones(0)}
              >
                Voltar ao tom original
              </button>
            )}
          </div>
        </div>

        {acordeDoTom && (
          <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200 dark:bg-slate-900 dark:border-slate-700">
            <p className="font-bold text-gray-700 mb-2 dark:text-gray-200">Acorde do tom ({tom})</p>
            <ChordDiagram chordData={acordeDoTom} />
          </div>
        )}

        <h2 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-100">Cifra</h2>
        <Cifra texto={transposeText(songData.letra, semitones)} />

        {songData.youtubeId && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-100">
              Vídeo Aula / Clip
            </h2>
            <div className="aspect-video rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${songData.youtubeId}`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
