import { useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MessageCircle } from "lucide-react";
import BarraCifra from "../components/BarraCifra";
import Cifra from "../components/Cifra";
import Diagramas from "../components/Diagramas";
import Button from "../components/ui/Button";
import { musicas } from "../data/musicas";
import { linkWhatsApp } from "../data/site";
import { useCifrasPublicadas } from "../hooks/useCifrasPublicadas";
import { useRolagem } from "../hooks/useRolagem";
import { baixarTxt } from "../utils/downloadCifra";
import { extrairAcordes, transposeChord, transposeText } from "../utils/musicLogic";

const TAMANHOS = [14, 16, 18, 21, 24, 28];
const CHAVE_TAMANHO = "tpv-letra";

const tamanhoSalvo = () => {
  const salvo = Number(localStorage.getItem(CHAVE_TAMANHO));
  return TAMANHOS.includes(salvo) ? salvo : 18;
};

// A key remonta a página a cada música, para o tom escolhido não passar de uma para outra
export default function Song() {
  const { id } = useParams();
  return <SongView key={id} id={id} />;
}

function SongView({ id }) {
  const [semitones, setSemitones] = useState(0);
  const [tamanho, setTamanho] = useState(tamanhoSalvo);
  const fimRef = useRef(null);
  const rolagem = useRolagem(fimRef);
  const { cifras: publicadas, carregando } = useCifrasPublicadas();

  const songData = useMemo(() => {
    const parsedId = Number.parseInt(id, 10);

    if (!Number.isNaN(parsedId)) {
      const found = musicas.find((m) => m.id === parsedId);
      if (found) return found;
    }

    return publicadas.find((c) => c.id === id) || null;
  }, [id, publicadas]);

  if (!songData && carregando) {
    return <div className="p-10 text-center text-suave">Carregando a cifra</div>;
  }

  if (!songData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-3xl font-bold">Música não encontrada</h1>
        <Button to="/musicas">Ver as cifras</Button>
      </div>
    );
  }

  const tom = songData.tom && semitones ? transposeChord(songData.tom, semitones, songData.tom) : songData.tom;
  const texto = transposeText(songData.letra, semitones, songData.tom);
  // Um dos serviços de envio grava "Não informado" quando o campo fica vazio
  const compositores = songData.compositores === "Não informado" ? "" : songData.compositores;

  const mudarTamanho = (passo) => {
    const novo = TAMANHOS[TAMANHOS.indexOf(tamanho) + passo];
    if (!novo) return;
    setTamanho(novo);
    localStorage.setItem(CHAVE_TAMANHO, String(novo));
  };

  const baixar = () =>
    baixarTxt({
      titulo: songData.titulo,
      artista: songData.artista,
      compositores,
      tom,
      texto,
      endereco: window.location.href,
    });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <article>
        <Link to="/musicas" className="mb-6 inline-flex items-center text-suave hover:text-acorde print:hidden">
          <ArrowLeft size={18} className="mr-2" />
          Cifras
        </Link>

        <header className="mb-6">
          <h1 className="text-3xl font-bold sm:text-4xl">{songData.titulo}</h1>
          <p className="mt-1 text-lg">{songData.artista}</p>
          {compositores && <p className="text-suave">Composição: {compositores}</p>}
          {tom && (
            <p className="text-suave">
              Tom: <strong className="text-texto">{tom}</strong>
              {semitones !== 0 && (
                <>
                  {" "}
                  (original {songData.tom}){" "}
                  <button type="button" className="text-acorde underline print:hidden" onClick={() => setSemitones(0)}>
                    voltar
                  </button>
                </>
              )}
            </p>
          )}
        </header>

        <Diagramas acordes={extrairAcordes(texto)} />

        <div ref={fimRef}>
          <h2 className="sr-only">Cifra</h2>
          <Cifra texto={texto} tamanho={tamanho} />
        </div>

        <p className="mt-6 hidden text-sm print:block">Cifra do site Tocando Pra Valer: {window.location.href}</p>

        <BarraCifra
          tom={tom}
          onTom={(passo) => setSemitones((s) => (s + passo) % 12)}
          tamanho={tamanho}
          onTamanho={mudarTamanho}
          limites={[TAMANHOS[0], TAMANHOS[TAMANHOS.length - 1]]}
          rolagem={rolagem}
          onImprimir={() => window.print()}
          onBaixar={baixar}
        />
      </article>

      <section className="mt-10 rounded-xl bg-faixa p-6 print:hidden">
        <h2 className="text-xl font-semibold">Quer aprender a tocar essa música?</h2>
        <Button href={linkWhatsApp(`Olá! Quero aprender a tocar "${songData.titulo}".`)} className="mt-4">
          <MessageCircle size={20} /> Chamar no WhatsApp
        </Button>
      </section>

      {songData.youtubeId && (
        <section className="mt-10 print:hidden">
          <h2 className="mb-4 text-xl font-semibold">Vídeo</h2>
          <div className="aspect-video overflow-hidden rounded-xl border border-linha">
            <iframe
              src={`https://www.youtube.com/embed/${songData.youtubeId}`}
              title={`Vídeo de ${songData.titulo}`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            ></iframe>
          </div>
        </section>
      )}
    </div>
  );
}
