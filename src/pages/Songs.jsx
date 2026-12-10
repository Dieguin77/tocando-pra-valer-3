import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/ui/PageTitle';
import SearchField from '../components/ui/SearchField';
import { musicas } from '../data/musicas';
import { getCifrasPublicadas } from '../services/cifrasService';

export default function Songs() {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadedSongs, setUploadedSongs] = useState([]);
  const deferredSearch = useDeferredValue(searchTerm);

  useEffect(() => {
    setUploadedSongs(getCifrasPublicadas());
  }, []);

  const normalizedSearch = deferredSearch.trim().toLowerCase();

  const filteredSongs = useMemo(() => {
    const allMusicas = [...musicas, ...uploadedSongs];

    if (!normalizedSearch) {
      return allMusicas;
    }

    return allMusicas.filter((song) =>
      song.titulo.toLowerCase().includes(normalizedSearch) ||
      (song.artista && song.artista.toLowerCase().includes(normalizedSearch))
    );
  }, [normalizedSearch, uploadedSongs]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageTitle titulo="Cifras" />

      <SearchField
        rotulo="Buscar cifra ou artista"
        placeholder="Buscar por cifra ou artista"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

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
          <p className="mb-4 text-lg">
            Nenhuma cifra encontrada para <strong>&quot;{searchTerm}&quot;</strong>
          </p>
          <button type="button" onClick={() => setSearchTerm('')} className="font-semibold text-acorde underline">
            Limpar busca
          </button>
        </div>
      )}
    </div>
  );
}
