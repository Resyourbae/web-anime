import { useEffect, useState } from 'react';
import { fetchSchedule } from '../services/animeService';

const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const WeeklySchedule = () => {
  const [scheduleData, setScheduleData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(getCurrentDay());

  // Mendapatkan hari saat ini dalam bahasa Indonesia
  function getCurrentDay() {
    const dayIndex = new Date().getDay();
    // Convert from Sunday = 0 to Monday = 0
    return days[(dayIndex + 6) % 7];
  }

  useEffect(() => {
    const loadScheduleData = async () => {
      try {
        const response = await fetchSchedule();
        if (!response.success) {
          throw new Error('Failed to fetch schedule data');
        }
        setScheduleData(response.data);
        setIsLoading(false);
      } catch (err) {
        console.error('Schedule error:', err);
        setError(err.message);
        setIsLoading(false);
      }
    };

    loadScheduleData();
  }, []);

  if (isLoading) {
    return (
      <section className="animate-fade-in mb-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-1 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"></div>
            <h2 className="text-2xl font-bold text-white">Jadwal Rilis Anime</h2>
          </div>
        </div>
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-400 border-t-transparent"></div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="animate-fade-in mb-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-1 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"></div>
            <h2 className="text-2xl font-bold text-white">Jadwal Rilis Anime</h2>
          </div>
        </div>
        <div className="text-center py-8 text-red-500">{error}</div>
      </section>
    );
  }

  return (
    <section className="animate-fade-in mb-16">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-1 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"></div>
          <h2 className="text-2xl font-bold text-white">Jadwal Rilis Anime</h2>
        </div>
      </div>

      {/* Tabs untuk hari */}
      <div className="mb-6 flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
        {days.map((day) => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`px-6 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all duration-300 ${
              activeDay === day
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg shadow-yellow-600/20'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Grid anime untuk hari yang aktif */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {scheduleData[activeDay.toLowerCase()]?.map((anime, index) => (
          <div
            key={anime.title + index}
            className="bg-gray-800 rounded-xl p-4 animate-fade-in hover:bg-gray-750 transition-all duration-300"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex space-x-4">
              {/* Poster anime */}
              <div className="w-20 h-28 flex-shrink-0">
                <img
                  src={anime.poster || 'https://via.placeholder.com/80x112?text=No+Image'}
                  alt={anime.title}
                  className="w-full h-full object-cover rounded-lg"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/80x112?text=No+Image';
                  }}
                />
              </div>
              
              {/* Informasi anime */}
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium text-sm line-clamp-2 mb-1 hover:text-yellow-400 transition-colors">
                  {anime.title}
                </h3>
                
                <div className="space-y-1">
                  {/* Episode */}
                  <p className="text-gray-400 text-xs">
                    Episode: {anime.episode || 'N/A'}
                  </p>
                  
                  {/* Waktu rilis */}
                  <p className="text-gray-400 text-xs">
                    Rilis: {anime.time || 'TBA'}
                  </p>
                  
                  {/* Status */}
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400">
                    On Schedule
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Pesan jika tidak ada anime */}
        {(!scheduleData[activeDay.toLowerCase()] || scheduleData[activeDay.toLowerCase()].length === 0) && (
          <div className="col-span-full py-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-800 mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-gray-400">Tidak ada jadwal anime untuk hari {activeDay}</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default WeeklySchedule;