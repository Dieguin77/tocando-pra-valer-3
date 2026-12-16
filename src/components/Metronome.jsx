import { useState, useRef, useEffect, useCallback } from "react";
import { Play, Pause, Plus, Minus, Hand } from "lucide-react";

export default function Metronome() {
  const [bpm, setBpm] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(4);
  
  // Tap Tempo
  const [tapTimes, setTapTimes] = useState([]);
  
  const audioContextRef = useRef(null);
  const intervalRef = useRef(null);
  const luzesRef = useRef([]);
  // Lidos a cada batida, para mudar o andamento sem reiniciar o metrônomo
  const bpmRef = useRef(bpm);
  const compassoRef = useRef(beatsPerMeasure);
  bpmRef.current = bpm;
  compassoRef.current = beatsPerMeasure;

  // Frequências dos sons
  const CLICK_FREQ = 1000;
  const ACCENT_FREQ = 1500;

  const playClick = useCallback((quando, isAccent) => {
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = isAccent ? ACCENT_FREQ : CLICK_FREQ;

    gainNode.gain.setValueAtTime(0.5, quando);
    gainNode.gain.exponentialRampToValueAtTime(0.001, quando + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(quando);
    oscillator.stop(quando + 0.1);
  }, []);

  const parar = useCallback(() => {
    clearInterval(intervalRef.current);
    luzesRef.current.forEach(clearTimeout);
    luzesRef.current = [];
  }, []);

  // As batidas são marcadas no relógio do áudio, que não atrasa como o setInterval
  const startMetronome = () => {
    audioContextRef.current ??= new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioContextRef.current;
    ctx.resume();

    let proxima = ctx.currentTime + 0.05;
    let tempo = 0;

    intervalRef.current = setInterval(() => {
      proxima = Math.max(proxima, ctx.currentTime);
      while (proxima < ctx.currentTime + 0.1) {
        const atual = tempo % compassoRef.current;
        playClick(proxima, atual === 0);
        luzesRef.current.push(setTimeout(() => setBeat(atual), (proxima - ctx.currentTime) * 1000));
        proxima += 60 / bpmRef.current;
        tempo = atual + 1;
      }
      luzesRef.current = luzesRef.current.slice(-4);
    }, 25);
    setIsPlaying(true);
  };

  const stopMetronome = () => {
    parar();
    setIsPlaying(false);
    setBeat(0);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopMetronome();
    } else {
      startMetronome();
    }
  };

  useEffect(() => {
    return () => {
      parar();
      audioContextRef.current?.close();
      audioContextRef.current = null;
    };
  }, [parar]);

  // Ajustar BPM (incremento de 1)
  const adjustBpm = (amount) => {
    setBpm(prev => Math.max(20, Math.min(300, prev + amount)));
  };

  // Tap Tempo - calcula BPM baseado em toques
  const handleTapTempo = () => {
    const now = Date.now();
    const newTaps = [...tapTimes, now].filter(t => now - t < 3000); // Apenas últimos 3 segundos
    setTapTimes(newTaps);
    
    if (newTaps.length >= 2) {
      const intervals = [];
      for (let i = 1; i < newTaps.length; i++) {
        intervals.push(newTaps[i] - newTaps[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b) / intervals.length;
      const calculatedBpm = Math.round(60000 / avgInterval);
      setBpm(Math.max(20, Math.min(300, calculatedBpm)));
    }
  };

  const tempoLabel = () => {
    if (bpm < 60) return "Largo";
    if (bpm < 80) return "Adagio";
    if (bpm < 100) return "Andante";
    if (bpm < 120) return "Moderato";
    if (bpm < 140) return "Allegro";
    if (bpm < 180) return "Vivace";
    return "Presto";
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-xl border border-linha p-6 sm:p-8">
      
      {/* Display de BPM */}
      <div className="text-center">
        <div className="text-7xl font-bold tabular-nums">
          {bpm}
        </div>
        <div className="mt-1 text-sm text-suave">
          BPM, {tempoLabel()}
        </div>
      </div>

      {/* Controles de BPM - incremento de 1 */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Diminuir 1 BPM"
          onClick={() => adjustBpm(-1)}
          className="w-12 h-12 rounded-full shrink-0 border border-linha text-texto hover:bg-faixa flex items-center justify-center"
        >
          <Minus size={20} />
        </button>
        
        <input
          type="range"
          aria-label="Andamento em BPM"
          min="20"
          max="300"
          value={bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          className="h-2 w-40 min-w-0 cursor-pointer appearance-none rounded-lg bg-linha accent-blue-500"
        />
        
        <button
          type="button"
          aria-label="Aumentar 1 BPM"
          onClick={() => adjustBpm(1)}
          className="w-12 h-12 rounded-full shrink-0 border border-linha text-texto hover:bg-faixa flex items-center justify-center"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Visualização dos beats com ponteiro animado estilo metrônomo físico */}
      <div className="relative w-full max-w-xs h-24 flex flex-col items-center justify-center select-none mb-2">
        {/* Ponteiro animado */}
        <div
          className="absolute left-1/2 bottom-6 w-1 h-20 bg-suave origin-bottom transition-transform duration-200"
          style={{
            // Alterna entre dois ângulos: -35° (esquerda) e +35° (direita)
            transform: `translateX(-50%) rotate(${beat % 2 === 0 ? -35 : 35}deg)`
          }}
        >
          {/* Bolinha na ponta do ponteiro */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-brand-blue" />
        </div>
        {/* Base do metrônomo */}
        <div className="absolute left-1/2 bottom-4 w-8 h-3 bg-linha rounded-b-xl -translate-x-1/2" />
        {/* Marcadores dos beats */}
        <div className="relative z-10 flex w-full justify-between px-2 mt-16">
          {Array.from({ length: beatsPerMeasure }).map((_, i) => (
            <div
              key={i}
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-base transition-all duration-200 border-2 ${
                isPlaying && beat === i
                  ? i === 0
                    ? "bg-brand-blue text-white border-brand-blue scale-125"
                    : "bg-faixa text-acorde border-acorde scale-110"
                  : "bg-fundo text-suave border-linha"
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Seletor de compasso - 2/4, 3/4, 4/4 sempre visível */}
      <div className="flex items-center gap-3 w-full justify-center mt-2 mb-2">
        <span className="text-sm font-medium text-suave">Compasso:</span>
        {[2, 3, 4].map((beats) => (
          <button
            key={beats}
            onClick={() => setBeatsPerMeasure(beats)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${
              beatsPerMeasure === beats
                ? "bg-brand-blue text-white border-brand-blue"
                : "text-acorde border-linha hover:bg-faixa"
            }`}
            style={{minWidth: 56}}
          >
            {beats}/4
          </button>
        ))}
      </div>

      {/* Botões principais */}
      <div className="flex items-center gap-4">
        {/* Tap Tempo */}
        <button
          onClick={handleTapTempo}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border border-linha text-texto font-medium hover:bg-faixa"
        >
          <Hand size={18} />
          Marcar tempo
        </button>

        {/* Botão Play/Pause - AZUL */}
        <button
          type="button"
          aria-label={isPlaying ? "Parar" : "Tocar"}
          onClick={togglePlay}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all active:scale-95 ${
            isPlaying
              ? "bg-gray-700 hover:bg-gray-600 text-white"
              : "bg-brand-blue hover:bg-blue-600 text-white"
          }`}
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>
      </div>

      {/* Presets de tempo */}
      <div className="flex flex-wrap justify-center gap-2">
        {[60, 80, 100, 120, 140, 160].map((tempo) => (
          <button
            key={tempo}
            onClick={() => setBpm(tempo)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              bpm === tempo
                ? "bg-brand-blue text-white"
                : "border border-linha text-suave hover:bg-faixa"
            }`}
          >
            {tempo}
          </button>
        ))}
      </div>
    </div>
  );
}
