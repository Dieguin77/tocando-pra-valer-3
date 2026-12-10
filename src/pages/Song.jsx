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
  "flex h-10 w-10 items-center justify-center rounded-lg border border-linha bg-fundo text-texto hover:text-acorde";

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
    return <div className="p-10 text-center text-suave">Música não encontrada!</div>;
  }

  const tom = songData.tom && semitones ? transposeChord(songData.tom, semitones) : songData.tom;
  // O dicionário de acordes só tem sustenidos, e transposeChord converte os bemóis
  const acordeDoTom = songData.tom && chordsDB[transposeChord(songData.tom, semitones)];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/musicas" className="mb-6 inline-flex items-center text-suave hover:text-acorde">
        <ArrowLeft size={18} className="mr-2" />
        Cifras
      </Link>

      <h1 className="text-3xl font-bold sm:text-4xl">{songData.titulo}</h1>
      <p className="mb-6 mt-1 text-lg text-suave">{songData.artista}</p>

      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-xl bg-faixa p-3">
        <button
          type="button"
          className={BOTAO_TOM}
          onClick={() => setSemitones((s) => (s - 1) % 12)}
          aria-label="Descer meio tom"
        >
          <Minus size={16} />
        </button>
        <span className="font-semibold" aria-live="polite">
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
          <button type="button" className="text-sm text-acorde underline" onClick={() => setSemitones(0)}>
            Voltar ao tom original
          </button>
        )}
      </div>

      {acordeDoTom && (
        <figure className="mb-8 inline-block text-center">
          <ChordDiagram chordData={acordeDoTom} />
          <figcaption className="text-sm text-suave">Acorde do tom ({tom})</figcaption>
        </figure>
      )}

      <h2 className="sr-only">Cifra</h2>
      <Cifra texto={transposeText(songData.letra, semitones)} />

      {songData.youtubeId && (
        <div className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Vídeo</h2>
          <div className="aspect-video overflow-hidden rounded-xl border border-linha">
            <iframe
              src={`https://www.youtube.com/embed/${songData.youtubeId}`}
              title={`Vídeo de ${songData.titulo}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
}
