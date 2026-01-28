import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchLatestManga, searchManga, fetchPopularManga, fetchAllManga, fetchTopManga } from '../services/mangaService';
import logo from '../assets/aysernii-logo-putih.png';
import '../styles/Manga.css';

function MangaPage() {
  const [latestMangas, setLatestMangas] = useState([]);
  const [popularMangas, setPopularMangas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Fetching manga data...');
        const [latestResponse, popularResponse] = await Promise.all([
          fetchLatestManga(),
          fetchPopularManga()
        ]);
        
        console.log('Latest manga response:', latestResponse);
        console.log('Popular manga response:', popularResponse);
        
        const latestData = latestResponse?.data || [];
        const popularData = popularResponse?.data || [];
        
        console.log('Latest manga data:', latestData);
        console.log('Popular manga data:', popularData);
        
        setLatestMangas(latestData);
        setPopularMangas(popularData);
      } catch (error) {
        console.error('Error fetching manga:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length > 2) {
      try {
        const results = await searchManga(query);
        setSearchResults(results.data || []);
      } catch (error) {
        console.error('Error searching manga:', error);
      }
    } else {
      setSearchResults([]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <div className="text-white text-xl font-medium animate-pulse">Loading manga...</div>
      </div>
    );
  }

  return (
    <div className="manga-page pt-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Logo and Back Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-all duration-300 group"
            >
              <svg
                className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Anime
            </Link>
          </div>
          <div className="flex items-center space-x-3">
            <img 
              src={logo} 
              alt="AyserNii Logo" 
              className="h-8 w-8"
            />
            <span className="text-white font-bold text-xl tracking-wider">
              AyserNiiKU
            </span>
          </div>
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Search manga..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full bg-neutral-800/50 text-white px-4 py-3 rounded-lg border border-neutral-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
            />
            {searchResults.length > 0 && searchQuery && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-neutral-800 border border-neutral-700 rounded-lg shadow-xl z-50">
                <div className="search-results p-2">
                  {searchResults.map((manga) => (
                    <a
                      key={manga.id}
                      href={`https://myanimelist.net/manga/${manga.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 hover:bg-neutral-700/50 rounded-lg transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={manga.coverImage || 'https://via.placeholder.com/100x150?text=No+Image'}
                          alt={manga.title}
                          className="w-12 h-16 object-cover rounded"
                        />
                        <div>
                          <h3 className="text-white font-medium">{manga.title}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-neutral-400 text-sm">{manga.type || 'Manga'}</span>
                            {manga.score && (
                              <span className="text-yellow-400 text-sm flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                                </svg>
                                {manga.score}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Latest Manga Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-1 bg-purple-400 rounded-full shadow-lg shadow-purple-400/50"></div>
              <h2 className="text-2xl font-bold text-white">Latest Updates</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {latestMangas.map((manga) => (
              <div key={manga.id} className="manga-card">
                <a href={`https://myanimelist.net/manga/${manga.id}`} target="_blank" rel="noopener noreferrer" className="block">
                  <div className="relative group">
                    <img
                      src={manga.coverImage || 'https://via.placeholder.com/300x400?text=No+Image'}
                      alt={manga.title}
                      className="w-full h-64 object-cover rounded-lg transition-all duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-lg"/>
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                      <h3 className="font-medium truncate">{manga.title}</h3>
                      <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center space-x-2">
                          {manga.score && (
                            <span className="text-yellow-400 text-sm flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                              </svg>
                              {manga.score}
                            </span>
                          )}
                          <span className="text-neutral-300 text-sm">{manga.type}</span>
                        </div>
                        {manga.latestChapter && (
                          <span className="text-neutral-300 text-sm">{manga.latestChapter} Ch</span>
                        )}
                      </div>
                      {manga.status && (
                        <span className={`text-xs px-2 py-0.5 rounded-full mt-2 inline-block
                          ${manga.status === 'Publishing' ? 'bg-green-500/20 text-green-400' : 
                            manga.status === 'Finished' ? 'bg-blue-500/20 text-blue-400' : 
                            'bg-gray-500/20 text-gray-400'}`}>
                          {manga.status}
                        </span>
                      )}
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Manga Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-1 bg-pink-400 rounded-full shadow-lg shadow-pink-400/50"></div>
              <h2 className="text-2xl font-bold text-white">Popular Manga</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {popularMangas.map((manga) => (
              <div key={manga.id} className="manga-card">
                <a href={`/manga/${manga.id}`} className="block">
                  <div className="relative group">
                    <img
                      src={manga.coverImage || manga.image}
                      alt={manga.title}
                      className="w-full h-64 object-cover rounded-lg transition-all duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-lg"/>
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                      <h3 className="font-medium truncate">{manga.title}</h3>
                      {manga.rating && (
                        <div className="flex items-center mt-1">
                          <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                          </svg>
                          <span className="text-sm text-yellow-400">{manga.rating || 'N/A'}</span>
                        </div>
                      )}
                      {manga.latestChapter && (
                        <p className="text-sm text-neutral-300 mt-1">Chapter {manga.latestChapter}</p>
                      )}
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default MangaPage;