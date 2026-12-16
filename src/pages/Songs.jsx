import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/ui/PageTitle';
import SearchField from '../components/ui/SearchField';
import { musicas } from '../data/musicas';
import { useCifrasPublicadas } from '../hooks/useCifrasPublicadas';

const TODOS = '';
const ESTILOS = [...new Set(musicas.map((m) => m.estilo))];

// "graca" precisa achar "Graça"
const semAcento = (texto) => (texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function Songs() {
  const [searchTerm, setSearchTerm] = useState('');
  const [estilo, setEstilo] = useState(TODOS);
  const [tom, setTom] = useState(TODOS);
  const { cifras: uploadedSongs } = useCifrasPublicadas();
  const deferredSearch = useDeferredValue(searchTerm);

  const allSongs = useMemo(() => [...musicas, ...uploadedSongs], [uploadedSongs]);
  const tons = useMemo(() => [...new Set(allSongs.map((s) => s.tom).filter(Boolean))].sort(), [allSongs]);
  const normalizedSearch = semAcento(deferredSearch.trim());

  const filteredSongs = allSongs.filter(
    (song) =>
      (!estilo || song.estilo === estilo) &&
      (!tom || song.tom === tom) &&
      (!normalizedSearch ||
        semAcento(song.titulo).includes(normalizedSearch) ||
        semAcento(song.artista).includes(normalizedSearch))
  );

  const limpar = () => {
    setSearchTerm('');
    setEstilo(TODOS);
    setTom(TODOS);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageTitle titulo="Cifras" />

      <SearchField
        rotulo="Buscar cifra ou artista"
        placeholder="Buscar por cifra ou artista"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por estilo">
          {[TODOS, ...ESTILOS].map((opcao) => (
            <button
              key={opcao}
              type="button"
              onClick={() => setEstilo(opcao)}
              aria-pressed={estilo === opcao}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                estilo === opcao ? 'bg-brand-blue text-white' : 'border border-linha hover:bg-faixa'
              }`}
            >
              {opcao || 'Todos'}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Tom
          <select
            value={tom}
            onChange={(e) => setTom(e.target.value)}
            className="rounded-lg border border-linha bg-fundo px-3 py-2 text-texto"
          >
            <option value={TODOS}>Todos</option>
            {tons.map((opcao) => (
              <option key={opcao} value={opcao}>
                {opcao}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredSongs.length > 0 && (
        <>
          <p className="mb-2 mt-6 text-sm text-suave" aria-live="polite">
            {filteredSongs.length} {filteredSongs.length === 1 ? 'cifra' : 'cifras'}
          </p>
          <ul className="divide-y divide-linha border-y border-linha">
            {filteredSongs.map((song) => (
              <li key={song.id}>
                <Link to={`/musica/${song.id}`} className="flex items-center justify-between gap-4 px-2 py-3 hover:bg-faixa">
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold">{song.titulo}</span>
                    <span className="block truncate text-sm text-suave">{song.artista}</span>
                  </span>
                  <span className="shrink-0 font-bold text-acorde">
                    <span className="sr-only">Tom </span>
                    {song.tom}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {filteredSongs.length === 0 && (
        <div className="py-16 text-center">
          <p className="mb-4 text-lg">Nenhuma cifra encontrada com essa busca.</p>
          <button type="button" onClick={limpar} className="font-semibold text-acorde underline">
            Limpar busca e filtros
          </button>
        </div>
      )}
    </div>
  );
}
