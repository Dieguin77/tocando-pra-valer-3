import { useState } from "react";
import { transposeText } from "../utils/musicLogic";
import { Music, ArrowLeft, X, Minus, Plus, Loader2, AlertCircle } from "lucide-react";
import Button from "../components/ui/Button";
import PageTitle from "../components/ui/PageTitle";
import SearchField from "../components/ui/SearchField";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [loading, setLoading] = useState(false);
  const [transposition, setTransposition] = useState(0);
  const [searchError, setSearchError] = useState("");

  // APIs disponíveis
  const LYRICS_OVH_API = "https://api.lyrics.ovh/v1";
  // Chave da Vagalume: prioriza variável de ambiente (VITE_VAGALUME_API_KEY),
  // com fallback para a chave pública padrão.
  const VAGALUME_API_KEY =
    import.meta.env.VITE_VAGALUME_API_KEY || "660a4395f992ff67786584e238f501aa";

  // Função para converter string para slug
  const toSlug = (str) => {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  // Estratégias de requisição: tenta direto primeiro (APIs com CORS aberto,
  // como Lyrics.ovh) e, em caso de bloqueio CORS, recorre a proxies públicos
  // confiáveis. Cada proxy recebe a URL-alvo já codificada.
  const PROXIES = [
    // 1ª opção: nossa Serverless Function na Vercel (same-origin, sem CORS).
    (target) => `/api/proxy?url=${encodeURIComponent(target)}`,
    // Fallbacks (úteis em dev, onde /api não existe, ou se a function falhar):
    (target) => target, // direto (Lyrics.ovh costuma ter CORS aberto)
    (target) => `https://api.allorigins.win/raw?url=${encodeURIComponent(target)}`,
  ];

  // Função para tentar múltiplas estratégias com timeout robusto
  const fetchWithProxy = async (targetUrl, isJson = true, timeoutMs = 12000) => {
    let lastError = null;

    for (const buildUrl of PROXIES) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const url = buildUrl(targetUrl);
        const response = await fetch(url, {
          // NÃO enviar header "Origin": é um header proibido e o navegador o ignora.
          headers: { Accept: isJson ? "application/json, text/plain, */*" : "text/plain, */*" },
          signal: controller.signal,
        });

        if (!response.ok) {
          lastError = new Error(`HTTP ${response.status}`);
          continue;
        }

        // Alguns proxies retornam text/plain mesmo para JSON: parse defensivo.
        const raw = await response.text();
        if (!raw) {
          lastError = new Error("Resposta vazia");
          continue;
        }
        if (!isJson) return raw;
        try {
          return JSON.parse(raw);
        } catch {
          lastError = new Error("JSON inválido");
          continue;
        }
      } catch (e) {
        lastError = e;
        console.log(e?.name === "AbortError" ? "Timeout na requisição..." : "Estratégia falhou, tentando próxima...");
      } finally {
        clearTimeout(timeoutId);
      }
    }

    throw lastError || new Error("Falha na conexão");
  };

  // ========== BUSCA LETRAS (Lyrics.ovh) ==========
  const searchLyrics = async (artist, song) => {
    const url = `${LYRICS_OVH_API}/${encodeURIComponent(artist)}/${encodeURIComponent(song)}`;
    const data = await fetchWithProxy(url, true, 15000);
    return data.lyrics;
  };

  // Busca informações do artista no Vagalume
  const fetchArtistInfo = async (artistSlug) => {
    try {
      const url = `https://api.vagalume.com.br/${artistSlug}/index.js`;
      const data = await fetchWithProxy(url);
      return data;
    } catch (e) {
      console.warn("fetchArtistInfo falhou:", artistSlug, e?.message);
      return null;
    }
  };

  // ========== BUSCA PRINCIPAL ==========
  const searchMusic = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);
    setSelectedSong(null);
    setSearchError("");

    const parts = query.split('-').map(p => p.trim());
    
    try {
      if (parts.length >= 2) {
        const artist = parts[0];
        const song = parts.slice(1).join(' ');
        
        try {
          const lyrics = await searchLyrics(artist, song);
          if (lyrics) {
            setSelectedSong({
              title: song,
              artist: artist,
              text: lyrics
            });
            setTransposition(0);
            return;
          }
        } catch {
          console.log("Lyrics.ovh não encontrou, tentando lista do artista...");
        }
        
        try {
          const vagalumeUrl = `https://api.vagalume.com.br/search.php?art=${encodeURIComponent(artist)}&mus=${encodeURIComponent(song)}&apikey=${VAGALUME_API_KEY}`;
          const data = await fetchWithProxy(vagalumeUrl);
          if ((data.type === 'exact' || data.type === 'approx') && data.mus?.length > 0) {
            setResults(data.mus.map(item => ({
              id: item.id,
              title: item.name,
              band: data.art.name,
            })));
            return;
          }
        } catch (e) {
          console.warn("Vagalume search.php falhou:", e?.message);
        }

        setSearchError(`"${song}" de "${artist}" não encontrada. Verifique o nome do artista e da música.`);
        return;
      }
      
      const artistSlug = toSlug(query);
      const artistData = await fetchArtistInfo(artistSlug);
      
      if (artistData?.artist?.lyrics?.item) {
        setResults(artistData.artist.lyrics.item.slice(0, 25).map(item => ({
          id: item.id,
          title: item.desc,
          band: artistData.artist.desc,
        })));
        return;
      }
      
      setSearchError(`Nenhum resultado para "${query}". Use o formato: Artista - Música`);
      
    } catch (error) {
      console.error("Erro na busca:", error);
      setSearchError("Erro na conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // ========== BUSCAR LETRA DA MÚSICA SELECIONADA ==========
  const fetchSongContent = async (songInfo) => {
    setLoading(true);
    setSearchError("");
    
    const artist = songInfo.band;
    const song = songInfo.title;
    
    try {
      try {
        const lyrics = await searchLyrics(artist, song);
        if (lyrics) {
          setSelectedSong({
            title: song,
            artist: artist,
            text: lyrics
          });
          setTransposition(0);
          return;
        }
      } catch {
        console.log("Lyrics.ovh falhou, tentando Vagalume...");
      }
      
      const targetUrl = `https://api.vagalume.com.br/search.php?art=${encodeURIComponent(artist)}&mus=${encodeURIComponent(song)}&apikey=${VAGALUME_API_KEY}`;
      const data = await fetchWithProxy(targetUrl);
      
      if (data.type === 'exact' || data.type === 'approx') {
        setSelectedSong({
          title: data.mus[0].name,
          artist: data.art.name,
          text: data.mus[0].text 
        });
        setTransposition(0);
        return;
      }
      
      setSearchError("Letra não disponível para esta música.");
    } catch (error) {
      console.error("Erro ao buscar letra:", error);
      setSearchError("Não foi possível carregar a letra.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {!selectedSong && (
        <>
          <PageTitle titulo="Buscar letras">
            A busca usa Lyrics.ovh e Vagalume. Escreva no formato Artista - Música.
          </PageTitle>

          <div className="mb-8 flex gap-3">
            <SearchField
              rotulo="Artista e música"
              placeholder="Ex: Legião Urbana - Tempo Perdido"
              className="flex-1"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchMusic()}
            />
            <Button onClick={searchMusic} disabled={loading}>
              {loading && <Loader2 size={20} className="animate-spin" />}
              Buscar
            </Button>
          </div>
        </>
      )}

      {loading && !selectedSong && (
        <p role="status" className="py-8 text-center text-suave">Buscando músicas...</p>
      )}

      {searchError && !loading && (
        <div className="mb-8 flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          <AlertCircle size={20} className="shrink-0" />
          <p>{searchError}</p>
        </div>
      )}

      {!selectedSong && results.length > 0 && !loading && (
        <>
          <p className="mb-2 text-sm text-suave">
            {results.length} {results.length === 1 ? "resultado" : "resultados"}
          </p>
          <ul className="divide-y divide-linha border-y border-linha">
            {results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => fetchSongContent(item)}
                  className="flex w-full items-center justify-between gap-4 px-2 py-3 text-left hover:bg-faixa"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold">{item.title}</span>
                    <span className="block truncate text-sm text-suave">{item.band}</span>
                  </span>
                  <Music size={18} className="shrink-0 text-acorde" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {selectedSong && !loading && (
        <>
          <button
            type="button"
            onClick={() => setSelectedSong(null)}
            className="mb-6 inline-flex items-center gap-2 text-suave hover:text-acorde"
          >
            <ArrowLeft size={18} />
            Voltar à busca
          </button>

          <h1 className="text-3xl font-bold">{selectedSong.title}</h1>
          <p className="mb-6 mt-1 text-lg text-suave">{selectedSong.artist}</p>

          <div className="mb-6 flex items-center gap-3 rounded-xl bg-faixa p-3">
            <button
              type="button"
              onClick={() => setTransposition((prev) => prev - 1)}
              aria-label="Descer meio tom"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-linha bg-fundo hover:text-acorde"
            >
              <Minus size={18} />
            </button>
            <span className="min-w-[3ch] text-center font-bold" aria-live="polite">
              {transposition > 0 ? `+${transposition}` : transposition}
            </span>
            <button
              type="button"
              onClick={() => setTransposition((prev) => prev + 1)}
              aria-label="Subir meio tom"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-linha bg-fundo hover:text-acorde"
            >
              <Plus size={18} />
            </button>
            <Button variante="contorno" tamanho="pequeno" className="ml-auto bg-fundo" onClick={() => setSelectedSong(null)}>
              <X size={18} />
              Fechar
            </Button>
          </div>

          <pre className="min-h-[300px] whitespace-pre-wrap font-mono text-base leading-relaxed sm:text-lg">
            {transposeText(selectedSong.text, transposition)}
          </pre>
        </>
      )}
    </div>
  );
}
