import { useState, useEffect, useRef } from 'react';
import { searchAnime } from '../services/animeService';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (query && query.length >= 2) { // Minimal 2 karakter untuk mencari
        setIsSearching(true);
        try {
          const data = await searchAnime(query);
          console.log('Search component received data:', data);
          
          // Handle berbagai kemungkinan struktur data
          const searchResults = data?.data || [];
          console.log('Processed search results:', searchResults);
          
          setResults(searchResults);
          setShowResults(true);
        } catch (error) {
          console.error('Search error:', error);
          setResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300); // Kurangi debounce time ke 300ms untuk respons lebih cepat

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <div className="relative" ref={searchRef}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            if (!query) {
              setIsFocused(false);
            }
          }}
          placeholder="Cari anime..."
          className={`transition-all duration-300 ease-in-out ${
            isFocused
              ? 'w-72 bg-white/20 ring-2 ring-blue-400'
              : 'w-60 bg-white/10 hover:bg-white/15'
          } px-4 py-2 rounded-full border border-white/20 text-white placeholder-white/50 focus:outline-none`}
        />
        <div className={`absolute right-3 top-1/2 transform -translate-y-1/2 transition-opacity duration-300 ${
          isSearching ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-blue-500"></div>
        </div>
      </div>

      {showResults && (
        <div className="absolute mt-2 w-full bg-[#1a1a1a] border border-white/20 rounded-xl shadow-lg overflow-hidden z-50">
          <div className="max-h-96 overflow-y-auto">
            {results.length > 0 ? (
              results.map((anime) => (
                <a
                  key={anime.slug || anime.id || Math.random()}
                  href={anime.otakudesu_url || anime.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 hover:bg-white/5 border-b border-white/10 last:border-0 transition-all duration-200"
                >
                  <div className="flex items-center space-x-4">
                    {anime.poster && (
                      <img
                        src={anime.poster}
                        alt={anime.title}
                        className="w-12 h-16 object-cover rounded"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate">{anime.title}</h3>
                      <p className="text-white/60 text-sm">
                        {anime.status === 'ongoing' && anime.current_episode
                          ? `Episode ${anime.current_episode}`
                          : anime.episode_count
                          ? `${anime.episode_count} Episode`
                          : anime.type || 'Anime'}
                      </p>
                    </div>
                  </div>
                </a>
              ))
            ) : (
              query.length >= 2 && !isSearching && (
                <div className="p-4 text-center text-white/60">
                  <p>Tidak ada hasil untuk "{query}"</p>
                  <p className="text-sm mt-1">Coba kata kunci lain</p>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;