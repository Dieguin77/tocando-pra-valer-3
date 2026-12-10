import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Music, Square } from "lucide-react";
import { detectarFrequencia, notaDaFrequencia } from "../utils/pitch";

const INTERVALO_MS = 100;
// A mediana das últimas leituras impede o ponteiro de pular
const LEITURAS = 5;
// Depois de 1,5 s sem som, a nota sai da tela
const SILENCIO_MAXIMO = 15;
const TOLERANCIA_CENTS = 6;

export default function Tuner() {
  const [ouvindo, setOuvindo] = useState(false);
  const [nota, setNota] = useState(null);
  const [erro, setErro] = useState("");
  const audioRef = useRef(null);
  const montadoRef = useRef(true);

  const desligar = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audioRef.current = null;
    clearInterval(audio.intervalo);
    audio.stream.getTracks().forEach((faixa) => faixa.stop());
    audio.contexto.close();
  }, []);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
      desligar();
    };
  }, [desligar]);

  const ligar = async () => {
    setErro("");
    // Criado ainda dentro do toque: o iPhone não libera áudio depois da pergunta de permissão
    const contexto = new (window.AudioContext || window.webkitAudioContext)();
    contexto.resume();
    let stream;
    try {
      // Sem os filtros de chamada de voz, que alteram o som do instrumento no celular
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch {
      contexto.close();
      setErro("Não foi possível usar o microfone. Libere o acesso nas permissões do navegador.");
      return;
    }

    if (!montadoRef.current || audioRef.current) {
      stream.getTracks().forEach((faixa) => faixa.stop());
      contexto.close();
      return;
    }

    const analisador = contexto.createAnalyser();
    analisador.fftSize = 4096;
    contexto.createMediaStreamSource(stream).connect(analisador);

    const amostras = new Float32Array(analisador.fftSize);
    let leituras = [];
    let silencio = 0;

    const intervalo = setInterval(() => {
      analisador.getFloatTimeDomainData(amostras);
      const frequencia = detectarFrequencia(amostras, contexto.sampleRate);

      if (!frequencia) {
        silencio += 1;
        if (silencio > SILENCIO_MAXIMO) {
          leituras = [];
          setNota(null);
        }
        return;
      }

      silencio = 0;
      leituras = [...leituras, frequencia].slice(-LEITURAS);
      if (leituras.length >= 3) {
        const ordenadas = [...leituras].sort((a, b) => a - b);
        setNota(notaDaFrequencia(ordenadas[Math.floor(ordenadas.length / 2)]));
      }
    }, INTERVALO_MS);

    audioRef.current = { contexto, stream, intervalo };
    setOuvindo(true);
  };

  const parar = () => {
    desligar();
    setOuvindo(false);
    setNota(null);
  };

  const afinada = nota && Math.abs(nota.cents) <= TOLERANCIA_CENTS;
  let orientacao = ouvindo ? "Toque uma corda" : "Ligue o microfone e toque uma corda";
  if (nota) {
    if (afinada) orientacao = "Afinada";
    else orientacao = nota.cents > 0 ? "Alta: afrouxe um pouco" : "Baixa: aperte um pouco";
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-xl border border-linha p-6 sm:p-8">
      <div className="flex h-28 flex-col items-center justify-center">
        {nota ? (
          <>
            <span className={`text-7xl font-bold leading-none ${afinada ? "text-green-600 dark:text-green-400" : ""}`}>
              {nota.nome}
            </span>
            <span className="mt-2 text-suave">
              {nota.letra}
              {nota.oitava}
            </span>
          </>
        ) : (
          <Music size={64} className="text-linha" aria-hidden="true" />
        )}
      </div>

      <div className="w-full max-w-xs" aria-hidden="true">
        <div className="relative h-3 rounded-full bg-faixa">
          <div className="absolute inset-y-0 left-[44%] w-[12%] rounded bg-linha" />
          <div className="absolute -inset-y-1 left-1/2 w-0.5 -translate-x-1/2 bg-suave" />
          {nota && (
            <div
              className={`absolute -top-1 h-5 w-5 -translate-x-1/2 rounded-full transition-[left] duration-150 ${
                afinada ? "bg-green-600" : "bg-brand-blue"
              }`}
              style={{ left: `${50 + nota.cents}%` }}
            />
          )}
        </div>
        <div className="mt-2 flex justify-between text-sm text-suave">
          <span>baixa</span>
          <span>alta</span>
        </div>
      </div>

      <p className="min-h-7 text-center text-lg font-semibold" aria-live="polite">
        {orientacao}
      </p>

      <button
        type="button"
        onClick={ouvindo ? parar : ligar}
        className={`flex items-center gap-2 rounded-lg px-6 py-3 font-semibold ${
          ouvindo ? "border border-linha hover:bg-faixa" : "bg-brand-blue text-white hover:bg-blue-600"
        }`}
      >
        {ouvindo ? <Square size={18} /> : <Mic size={20} />}
        {ouvindo ? "Parar" : "Ligar microfone"}
      </button>

      {erro && <p className="text-center text-sm text-red-600 dark:text-red-400">{erro}</p>}
    </div>
  );
}
