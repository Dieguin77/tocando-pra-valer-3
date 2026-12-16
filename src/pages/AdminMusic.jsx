import { useState } from 'react';
import { Link } from 'react-router-dom';
import SearchMusic from '../components/SearchMusic';
import EmojiIcon from '../components/EmojiIcon';
import './AdminMusic.css';

export default function AdminMusic() {
  const [songs, setSongs] = useState([]);

  const handleSongFound = (songData) => {
    // Adicionar a música encontrada à lista
    const newSong = {
      id: songs.length + 1,
      ...songData,
      tom: 'C', // Tom padrão
      letra: '', // Letra ainda vazia
    };

    setSongs([...songs, newSong]);
    alert(`"${newSong.titulo}" entrou na lista desta página. Ela ainda não está no site: baixe o JSON para guardar.`);
  };

  const removeSong = (id) => {
    setSongs(songs.filter(song => song.id !== id));
  };

  return (
    <div className="admin-music-container">
      <div className="admin-header">
        <Link to="/" className="back-link">← Voltar</Link>
        <h1><EmojiIcon emoji="book" size="lg" /> Admin - Adicionar Músicas</h1>
        <p>Busque músicas no Genius e monte um arquivo JSON para baixar</p>
      </div>

      <SearchMusic onSongFound={handleSongFound} />

      {songs.length > 0 && (
        <div className="songs-added">
          <h2><EmojiIcon emoji="check" size="lg" /> Músicas na lista ({songs.length})</h2>
          
          <div className="songs-list">
            {songs.map(song => (
              <div key={song.id} className="song-card">
                {song.imagem && (
                  <img src={song.imagem} alt={song.titulo} loading="lazy" decoding="async" className="song-image" />
                )}
                
                <div className="song-details">
                  <h3>{song.titulo}</h3>
                  <p><strong>Artista:</strong> {song.artista}</p>
                  <p><strong>Compositor:</strong> {song.compositores}</p>
                  <p><strong>Tom:</strong> {song.tom}</p>
                  
                  {song.url && (
                    <a href={song.url} target="_blank" rel="noopener noreferrer">
                      <EmojiIcon emoji="eye" size="md" /> Ver no Genius
                    </a>
                  )}
                </div>

                <button 
                  className="btn-remove"
                  onClick={() => removeSong(song.id)}
                  title="Remover música"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="export-section">
            <h3><EmojiIcon emoji="share" size="lg" /> Exportar Dados</h3>
            <button 
              className="btn-export"
              onClick={() => {
                const json = JSON.stringify(songs, null, 2);
                const blob = new Blob([json], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'musicas.json';
                a.click();
              }}
            >
              <EmojiIcon emoji="download" size="md" /> Download JSON
            </button>

            <p className="info">
              Você pode copiar este JSON e adicionar ao seu arquivo <code>src/data/musicas.jsx</code>
            </p>
          </div>
        </div>
      )}

      <div className="info-box">
        <h3>ℹ️ Como usar esta ferramenta</h3>
        <ol>
          <li>Busque uma música pelo título e artista</li>
          <li>Ela entra na lista desta página com as informações do Genius</li>
          <li>Baixe o JSON antes de sair: a lista some ao fechar ou recarregar a página</li>
          <li>No arquivo, complete a letra e confira o tom, que vem como C</li>
          <li>Para aparecer no site, a música precisa entrar em <code>src/data/musicas.jsx</code> com um id que ainda não exista</li>
        </ol>
      </div>
    </div>
  );
}
