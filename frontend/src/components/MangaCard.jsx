import React from 'react';

const MangaCard = ({ manga, onClick }) => {
  return (
    <div 
      className="bg-neutral-800 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 animate-fade-in border border-neutral-700 group cursor-pointer"
      onClick={onClick}
    >
      <div className="relative group">
        <img
          src={manga.thumbnail}
          alt={manga.title}
          className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"/>
        {manga.type && (
          <div className="absolute top-2 right-2">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
              manga.type.toLowerCase().includes('manga') ? 'bg-blue-500 text-white' :
              manga.type.toLowerCase().includes('manhwa') ? 'bg-red-500 text-white' :
              'bg-green-500 text-white'
            }`}>
              {manga.type}
            </span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent">
          <h2 className="text-white text-lg font-bold truncate">{manga.title}</h2>
          {manga.latestChapter && (
            <p className="text-gray-200 text-sm mt-1">
              {manga.latestChapter}
            </p>
          )}
        </div>
      </div>
      
      <div className="p-4">
        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-300 flex items-center">
              {manga.rating && (
                <>
                  <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                  {manga.rating}
                </>
              )}
            </span>
            {manga.views && (
              <span className="text-gray-300 flex items-center">
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                {manga.views}
              </span>
            )}
          </div>
          
          {manga.genres && (
            <div className="flex flex-wrap gap-2">
              {manga.genres.slice(0, 3).map((genre, index) => (
                <span 
                  key={index}
                  className="text-xs px-2 py-1 rounded-full bg-neutral-700/50 text-white/70"
                >
                  {genre}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MangaCard;