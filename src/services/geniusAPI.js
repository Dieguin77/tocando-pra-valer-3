import { pedirAdmin } from './adminApi';

// A busca passa por /api/admin, que guarda o token na Vercel (GENIUS_ACCESS_TOKEN).
// Token em variável VITE_ iria para o JavaScript público do site.

/**
 * Busca música no Genius
 * @param {string} title - Título da música
 * @param {string} artist - Artista
 * @returns {Promise<Object|null>} Dados da música
 */
export const searchSongOnGenius = async (title, artist) => {
  try {
    const { hit } = await pedirAdmin('genius', { query: `${title} ${artist}` });
    return hit;
  } catch (error) {
    console.error('Erro ao buscar música no Genius:', error);
    return null;
  }
};

/**
 * Busca letras de múltiplas músicas
 * @param {Array} musicas - Array de objetos com {titulo, artista}
 * @returns {Promise<Array>} Array de músicas com dados do Genius
 */
export const enrichSongsWithGeniusData = async (musicas) => {
  const enrichedMusicas = [];

  for (const musica of musicas) {
    try {
      // Pequeno delay para respeitar rate limit
      await new Promise(resolve => setTimeout(resolve, 500));

      const geniusData = await searchSongOnGenius(musica.titulo, musica.artista);

      if (geniusData) {
        enrichedMusicas.push({
          ...musica,
          ...geniusData,
          url: geniusData.url,
        });
      } else {
        enrichedMusicas.push(musica);
      }
    } catch (error) {
      console.error(`Erro ao buscar ${musica.titulo}:`, error);
      enrichedMusicas.push(musica);
    }
  }

  return enrichedMusicas;
};

/**
 * Busca letra em HTML do Genius (requer parsing)
 * Nota: Isso requer um servidor backend pois CORS pode bloquear
 * @param {string} url - URL da música no Genius
 * @returns {Promise<string>} Letra da música
 */
export const getLyricsFromGenius = async (_url) => {
  try {
    // Esta é uma operação complexa que requer backend
    // Genius não fornece letras via API por razões legais
    // Você precisa fazer parsing do HTML da página

    console.warn('Para obter letras do Genius, use um serviço backend');
    return null;
  } catch (error) {
    console.error('Erro ao buscar letra:', error);
    return null;
  }
};
