import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Search, ArrowLeft, Music } from 'lucide-react';
import { Link } from 'react-router-dom';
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
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="songs-responsive-container">

        {/* Header / Voltar */}
        <Link
          to="/"
          className="inline-flex items-center text-gray-500 hover:text-gray-900 transition-colors mb-8 dark:text-gray-400 dark:hover:text-white"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="text-sm font-medium">Voltar para o Início</span>
        </Link>

        {/* Título Principal */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 dark:text-gray-100">Cifras</h1>
          <p className="text-lg text-gray-500 dark:text-gray-400">
            Explore nossa coleção de cifras musicais.
          </p>
        </div>

        {/* Barra de Busca */}
        <div className="relative max-w-xl mb-10">
          <div className="glass-surface flex items-center rounded-xl border border-gray-200">
            <Search className="w-5 h-5 text-gray-400 ml-4" />
            <input
              type="text"
              placeholder="Buscar por cifra ou artista..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent p-4 text-gray-900 placeholder-gray-400 focus:outline-none dark:text-gray-100"
            />
          </div>
        </div>

        {/* Contador de resultados */}
        {filteredSongs.length > 0 && (
          <p className="text-sm text-gray-400 mb-4">
            {filteredSongs.length} {filteredSongs.length === 1 ? 'cifra encontrada' : 'cifras encontradas'}
          </p>
        )}

        {/* Grid de Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSongs.map((song) => (
            <Link
              to={`/musica/${song.id}`}
              key={song.id}
              className="group glass-surface border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 rounded-lg text-blue-500 group-hover:bg-blue-100 transition-colors dark:bg-slate-800 dark:text-sky-400 dark:group-hover:bg-slate-700">
                  <Music className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors dark:text-gray-100 dark:group-hover:text-sky-400">
                    {song.titulo}
                  </h3>
                  <p className="text-gray-500 text-sm mb-3 dark:text-gray-300">
                    {song.artista}
                  </p>
                  <span className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600 dark:bg-slate-800 dark:text-gray-300">
                    Tom: {song.tom}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Estado Vazio */}
        {filteredSongs.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4" aria-hidden="true">🎵</div>
            <p className="text-gray-700 font-medium text-lg mb-1 dark:text-gray-200">
              Nenhuma cifra encontrada
            </p>
            <p className="text-gray-400 text-sm mb-6">
              Não encontramos resultados para{' '}
              <span className="font-medium text-gray-600 dark:text-gray-300">&quot;{searchTerm}&quot;</span>
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-blue-500 hover:text-blue-600 text-sm font-medium transition-colors dark:text-sky-400"
              >
                Limpar busca
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}