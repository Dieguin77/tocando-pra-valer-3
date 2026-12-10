import { Music, BookOpen, Play, Printer } from "lucide-react";
import Button from "../components/ui/Button";

import imgAdolescente from "../assets/adolescente-tocando.jpg";
import imgCriancas from "../assets/crianças-tocando.jpg";
import imgHomem from "../assets/homem-tocando.jpg";
import imgIdosos from "../assets/idosos-tocando.jpg";
import imgLife from "../assets/life-violao.jpg";

const FOTOS = [
  { id: 1, img: imgAdolescente, titulo: "Jovens Talentos" },
  { id: 2, img: imgCriancas, titulo: "Iniciação Musical" },
  { id: 3, img: imgHomem, titulo: "Prática Constante" },
  { id: 4, img: imgIdosos, titulo: "Música em Qualquer Idade" },
  { id: 5, img: imgLife, titulo: "Estilo de Vida" },
];

const VIDEOS = [
  { id: 1, title: "Escalas campo harmônico", youtubeId: "3CflnDOcuso" },
  { id: 2, title: "Aprenda Aleluia", youtubeId: "Sdxn1JWn6z0" },
  { id: 3, title: "Acordes menores e maiores", youtubeId: "UGb-pvRd1ic" },
  { id: 4, title: "Tocando com aluno Gabriel", youtubeId: "KYkkP7mZyYU" },
  { id: 5, title: "Progressão em Samba", youtubeId: "oXkQ64mmwoE" },
  { id: 6, title: "O nosso General", youtubeId: "vijjN0QOUXw" },
];

const RECURSOS = [
  { icon: Music, title: "Mudança de tom", desc: "Suba ou desça o tom da cifra com um toque." },
  { icon: BookOpen, title: "Diagramas de acordes", desc: "Veja no braço cada acorde da música." },
  { icon: Printer, title: "Imprimir e baixar", desc: "Leve a cifra no papel ou num arquivo de texto." },
];

const scrollToSection = (sectionId) => {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function Home() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:pb-20 sm:pt-20">
        <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
          Domine o instrumento e toque com alma
        </h1>
        <p className="mt-6 max-w-xl text-lg text-suave">
          Aulas em vídeo, cifras e ferramentas para quem está aprendendo e para quem já toca.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button to="/musicas">Ver cifras</Button>
          <Button variante="contorno" onClick={() => scrollToSection("videos")}>
            Ver os vídeos
          </Button>
        </div>
      </section>

      <section className="border-t border-linha">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Na hora de tocar</h2>
            <ul className="mt-6 space-y-5">
              {RECURSOS.map(({ icon: Icone, title, desc }) => (
                <li key={title} className="flex items-start gap-4">
                  <Icone size={24} className="mt-1 shrink-0 text-acorde" />
                  <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="text-suave">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <img
            src={imgHomem}
            alt="Músico tocando violão"
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-xl object-cover"
          />
        </div>
      </section>

      <section id="videos" className="scroll-mt-16 border-t border-linha">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-3xl font-bold">Vídeos do canal Tocando Pra Valer</h2>
          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {VIDEOS.map((video) => (
              <figure key={video.id}>
                <div className="aspect-video w-full overflow-hidden rounded-lg bg-faixa">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.youtubeId}`}
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  ></iframe>
                </div>
                <figcaption className="mt-3 flex items-center gap-2 font-medium">
                  <Play size={16} className="shrink-0 text-acorde" />
                  {video.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="galeria" className="border-t border-linha">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-3xl font-bold">Música em qualquer idade</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
            {FOTOS.map((item) => (
              <img
                key={item.id}
                src={item.img}
                alt={item.titulo}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4] w-full rounded-lg object-cover last:col-span-2 last:aspect-[16/9] md:last:col-span-1 md:last:aspect-[3/4]"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-faixa">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-3xl font-bold">Pegue o violão e escolha uma cifra</h2>
          <p className="mt-3 text-lg text-suave">As cifras do site abrem sem cadastro e sem custo.</p>
          <Button to="/musicas" className="mt-6">
            <Music size={20} /> Ver cifras
          </Button>
        </div>
      </section>
    </>
  );
}
