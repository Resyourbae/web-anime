import { useState, useEffect } from 'react';
import { fetchAnimeByGenre } from '../services/animeGenreService';

// Daftar genre dengan ID dari Jikan API
const GENRES = [
  { id: 1, name: 'Action' },
  { id: 2, name: 'Adventure' },
  { id: 4, name: 'Comedy' },
  { id: 8, name: 'Drama' },
  { id: 10, name: 'Fantasy' },
  { id: 14, name: 'Horror' },
  { id: 7, name: 'Mystery' },
  { id: 22, name: 'Romance' },
  { id: 24, name: 'Sci-Fi' },
  { id: 36, name: 'Slice of Life' },
  { id: 30, name: 'Sports' },
  { id: 37, name: 'Supernatural' },
  { id: 41, name: 'Thriller' }
];

const AnimeGenreSection = ({ genre, animeList, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="mb-12">
      <div className="flex items-center space-x-3 mb-6">
        <div className="h-8 w-1 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50"></div>
        <h3 className="text-xl font-bold text-white capitalize">{genre}</h3>
        <span className="text-sm text-gray-400">({animeList.length} anime)</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {animeList.map((anime, index) => (
          <div
            key={anime.id || index}
            className="bg-white/10 backdrop-blur-md rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-white/20 group"
          >
            <div className="relative">
              <img
                src={anime.coverImage}
                alt={anime.title || 'Anime Cover'}
                className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://place-hold.it/300x400/666/ffffff/000000.png&text=No+Image';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"/>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-lg mb-2 text-white">{anime.title || 'Untitled Anime'}</h4>
              {anime.episodes && (
                <p className="text-gray-300 text-sm mb-2">
                  Episodes: {anime.episodes}
                </p>
              )}
              {anime.status && (
                <p className="text-gray-300 text-sm">{anime.status}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AnimeByGenre = () => {
  const [animeByGenre, setAnimeByGenre] = useState({});
  const [loadingStates, setLoadingStates] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadAnimeForGenre = async (genre) => {
      try {
        setLoadingStates(prev => ({ ...prev, [genre]: true }));
        const data = await fetchAnimeByGenre(genre.toLowerCase());
        
        if (isMounted) {
          setAnimeByGenre(prev => ({
            ...prev,
            [genre]: Array.isArray(data) ? data : []
          }));
          setLoadingStates(prev => ({ ...prev, [genre]: false }));
        }
      } catch (err) {
        console.error(`Error loading anime for ${genre}:`, err);
        if (isMounted) {
          setLoadingStates(prev => ({ ...prev, [genre]: false }));
          setAnimeByGenre(prev => ({
            ...prev,
            [genre]: []
          }));
        }
      }
    };

    const loadAllGenres = async () => {
      try {
        // Load genres sequentially instead of parallel to avoid rate limiting
        for (const genre of GENRES) {
          if (!isMounted) break;
          await loadAnimeForGenre(genre);
        }
      } catch (err) {
        console.error('Error in loadAllGenres:', err);
        setError('Failed to load some anime genres. Please try again later.');
      }
    };

    loadAllGenres();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Error State */}
      {error && (
        <div className="text-red-500 text-center p-4 bg-red-100/10 backdrop-blur-sm rounded-lg mb-8">
          {error}
        </div>
      )}

      {/* Genre Sections */}
      {GENRES.map(({ id, name }) => (
        <div key={id} className="mb-12">
          <div className="flex items-center space-x-3 mb-6">
            <div className="h-8 w-1 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50"></div>
            <h3 className="text-xl font-bold text-white">{name}</h3>
          </div>

          {loadingStates[id] ? (
            <div className="flex justify-center items-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : animeByGenre[genre]?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {animeByGenre[genre].map((anime, index) => (
                <div
                  key={anime.id || index}
                  className="bg-white/10 backdrop-blur-md rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-white/20 group"
                >
                  <div className="relative">
                    <img
                      src={anime.coverImage || anime.image || anime.poster}
                      alt={anime.title || 'Anime Cover'}
                      className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://place-hold.it/300x400/666/ffffff/000000.png&text=No+Image';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"/>
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-lg mb-2 text-white line-clamp-2">
                      {anime.title || 'Untitled Anime'}
                    </h4>
                    {anime.episodes && (
                      <p className="text-gray-300 text-sm mb-2">
                        Episodes: {anime.episodes}
                      </p>
                    )}
                    {anime.status && (
                      <p className="text-gray-300 text-sm">{anime.status}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-white/5 backdrop-blur-sm rounded-lg">
              <p className="text-gray-400">No anime found for {genre}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default AnimeByGenre;