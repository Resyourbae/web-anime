import React, { useState, useEffect } from 'react';
import { fetchGalleryImages } from '../services/galleryService';
import '../styles/Gallery.css';

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const loadImages = async () => {
      try {
        const galleryImages = await fetchGalleryImages();
        setImages(galleryImages);
        setLoading(false);
      } catch (error) {
        console.error('Error loading gallery images:', error);
        setLoading(false);
      }
    };

    loadImages();
  }, []);

  const filteredImages = images.filter(image => {
    const matchesFilter = filter === 'all' || image.status.toLowerCase() === filter;
    const matchesSearch = image.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-pulse text-white/90 flex items-center space-x-3">
          <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="gallery-container mt-24">
      <div className="controls-container mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-full transition-all ${
                filter === 'all'
                  ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/30'
                  : 'bg-neutral-800/50 text-white/70 hover:bg-neutral-700/50'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('ongoing')}
              className={`px-6 py-2 rounded-full transition-all ${
                filter === 'ongoing'
                  ? 'bg-neutral-800 text-white shadow-lg'
                  : 'bg-neutral-800/50 text-white/70 hover:bg-neutral-700/50'
              }`}
            >
              Ongoing
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-6 py-2 rounded-full transition-all ${
                filter === 'completed'
                  ? 'bg-neutral-800 text-white shadow-lg'
                  : 'bg-neutral-800/50 text-white/70 hover:bg-neutral-700/50'
              }`}
            >
              Completed
            </button>
          </div>
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search gallery..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-[300px] px-6 py-2 rounded-full bg-neutral-800/50 text-white/90 border border-pink-500/30 focus:outline-none focus:border-pink-500 placeholder-white/50"
            />
            <svg
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="gallery-grid">
        {filteredImages.map((image, index) => (
          <div
            key={image.id}
            className="gallery-item cursor-pointer"
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
            onClick={() => {
              setSelectedAnime(image);
              setShowDetails(true);
              // Trigger event to hide navbar
              window.dispatchEvent(new CustomEvent('hideNavbar'));
            }}
          >
            <div className="relative overflow-hidden rounded-xl group">
              <img
                src={image.imageUrl}
                alt={image.title}
                className="w-full h-[300px] object-cover transform transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"/>
              <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <h3 className="text-lg font-bold text-white mb-2">{image.title}</h3>
                <div className="flex items-center justify-between text-sm text-white/90">
                  <span>{image.description}</span>
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                    {image.rating}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Anime Detail Modal */}
      {showDetails && selectedAnime && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => {
            setShowDetails(false);
            setSelectedAnime(null);
            // Trigger event to show navbar
            window.dispatchEvent(new CustomEvent('showNavbar'));
          }}
        >
          <div 
            className="relative w-full max-w-4xl bg-neutral-900 rounded-xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative h-[400px]">
              <img 
                src={selectedAnime.imageUrl} 
                alt={selectedAnime.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent"/>
              <button
                onClick={() => {
                  setShowDetails(false);
                  setSelectedAnime(null);
                  // Trigger event to show navbar
                  window.dispatchEvent(new CustomEvent('showNavbar'));
                }}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white/90 transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">{selectedAnime.title}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedAnime.status === 'ongoing' ? 'bg-green-500' : 'bg-blue-500'
                } text-white`}>
                  {selectedAnime.status === 'ongoing' ? 'Ongoing' : 'Completed'}
                </span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center text-white/90">
                  <span className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                    Rating: {selectedAnime.rating}
                  </span>
                  <span className="mx-4">•</span>
                  <span>{selectedAnime.description}</span>
                </div>
                <button className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 rounded-lg font-medium transition-all">
                  Watch Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredImages.length === 0 && (
        <div className="text-center text-white/70 py-12 text-lg">
          No anime found matching your criteria.
        </div>
      )}
    </div>
  );
};

export default Gallery;