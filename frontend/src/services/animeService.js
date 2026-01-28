const API_BASE_URL = "https://www.sankavollerei.com";
const LOCAL_API_URL = "http://localhost:5000/api";

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  "Accept": "application/json"
};

let animeCache = null;

const fetchHomeAnime = async () => {
  try {
    console.log('Fetching home anime data...');
    
    // Menggunakan endpoint samehadaku untuk ongoing anime
    const ongoingResponse = await fetch(`${API_BASE_URL}/anime/samehadaku/ongoing`, { headers });
    if (!ongoingResponse.ok) throw new Error('Failed to fetch ongoing anime data');
    const ongoingData = await ongoingResponse.json();
    
    console.log('Raw ongoing data:', ongoingData);
    
    // Transform ongoing data
    const ongoingAnime = [];
    if (ongoingData.data && ongoingData.data.animeList && Array.isArray(ongoingData.data.animeList)) {
      for (const animeStr of ongoingData.data.animeList) {
        try {
          const anime = typeof animeStr === 'string' ? 
            JSON.parse(animeStr.replace(/@{|}/, '')) : 
            animeStr;
            
          // Extract slug from URL
          const urlParts = (anime.samehadakuUrl || '').split('/');
          const slug = urlParts[urlParts.length - 1] || urlParts[urlParts.length - 2] || '';

          ongoingAnime.push({
            title: anime.title,
            slug: slug,
            poster: anime.poster,
            status: "Ongoing",
            rating: anime.score,
            episode_count: "Ongoing",
            newest_episode: "Ongoing",
            otakudesu_url: anime.samehadakuUrl
          });
        } catch (e) {
          console.error('Error parsing ongoing anime:', e, animeStr);
        }
      }
    }
    
    // Ambil data complete anime dari endpoint samehadaku completed
    const completedResponse = await fetch(`${API_BASE_URL}/anime/samehadaku/completed`, { headers });
    if (!completedResponse.ok) throw new Error('Failed to fetch complete anime data');
    const completedData = await completedResponse.json();
    
    console.log('Raw completed data:', completedData);
    
    // Transform complete anime data
    const completeAnime = [];
    if (completedData.data && completedData.data.animeList && Array.isArray(completedData.data.animeList)) {
      for (const animeStr of completedData.data.animeList) {
        try {
          const anime = typeof animeStr === 'string' ?
            JSON.parse(animeStr.replace(/@{|}/, '')) :
            animeStr;

          completeAnime.push({
            title: anime.title,
            slug: anime.animeId || '',
            status: "Completed",
            poster: anime.poster || 'https://via.placeholder.com/300x400?text=No+Image',
            otakudesu_url: anime.samehadakuUrl || ''
          });
        } catch (e) {
          console.error('Error parsing complete anime:', e, animeStr);
        }
      }
    }

    console.log('Transformed data:', {
      ongoing: ongoingAnime.length,
      complete: completeAnime.length
    });

    // Gabungkan data
    return {
      data: {
        ongoing_anime: ongoingAnime,
        complete_anime: completeAnime.slice(0, 10) // Batasi 10 anime saja
      }
    };
  } catch (error) {
    console.error('Error fetching home anime:', error);
    throw error;
  }
};

const fetchSchedule = async () => {
  try {
    const response = await fetch(`${LOCAL_API_URL}/schedule`, { headers });
    if (!response.ok) throw new Error('Failed to fetch anime schedule');
    const data = await response.json();
    return data; // Backend already returns grouped data in { success, data } format
  } catch (error) {
    console.error('Error fetching schedule:', error);
    throw error;
  }
};

const GOGOANIME_API = "https://gogoanime2.p.rapidapi.com";
const GOGOANIME_HEADERS = {
  "X-RapidAPI-Key": "YOUR_API_KEY_HERE", // User will need to replace this or I will use a placeholder
  "X-RapidAPI-Host": "gogoanime2.p.rapidapi.com"
};

const fetchGogoAnimeSearch = async (query) => {
  try {
    const response = await fetch(`${GOGOANIME_API}/search?keyw=${encodeURIComponent(query)}`, { headers: GOGOANIME_HEADERS });
    return await response.json();
  } catch (error) {
    console.error('GogoAnime Search Error:', error);
    return [];
  }
};

const fetchGogoAnimeDetails = async (animeId) => {
  try {
    const response = await fetch(`${GOGOANIME_API}/anime-details/${animeId}`, { headers: GOGOANIME_HEADERS });
    return await response.json();
  } catch (error) {
    console.error('GogoAnime Details Error:', error);
    return null;
  }
};

const fetchGogoEpisodeStream = async (episodeId) => {
  try {
    const response = await fetch(`${GOGOANIME_API}/vidcdn/watch/${episodeId}`, { headers: GOGOANIME_HEADERS });
    return await response.json();
  } catch (error) {
    console.error('GogoAnime Stream Error:', error);
    return null;
  }
};

const KITSU_API = "https://kitsu.io/api/edge";

const fetchKitsuAnimeDetails = async (title) => {
  try {
    const search = async (q) => {
       const response = await fetch(`${KITSU_API}/anime?filter[text]=${encodeURIComponent(q)}`, {
        headers: {
          'Accept': 'application/vnd.api+json',
          'Content-Type': 'application/vnd.api+json'
        }
      });
      const data = await response.json();
      return data.data && data.data.length > 0 ? data.data[0] : null;
    };

    // Try full title
    let result = await search(title);
    
    // If failed and has "Season", try without "Season"
    if (!result && title.toLowerCase().includes('season')) {
      const baseTitle = title.split(/season/i)[0].trim();
      result = await search(baseTitle);
    }

    // If still failed, try first 3 words
    if (!result) {
      const words = title.split(' ').slice(0, 3).join(' ');
      if (words && words !== title) {
        result = await search(words);
      }
    }

    return result;
  } catch (error) {
    console.error('Kitsu Details Error:', error);
    return null;
  }
};

const fetchPopularAnime = async () => {
  try {
    console.log('Fetching popular anime from Samehadaku...');
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/popular`, { headers });
    if (!response.ok) throw new Error('Failed to fetch popular anime');
    const responseData = await response.json();
    
    console.log('Raw popular anime data:', responseData);

    const popularAnime = [];
    if (responseData.data && responseData.data.animeList && Array.isArray(responseData.data.animeList)) {
      for (const animeStr of responseData.data.animeList) {
        try {
          const anime = typeof animeStr === 'string' ?
            JSON.parse(animeStr.replace(/@{|}/, '')) :
            animeStr;

          // Extract slug from URL or animeId
          const urlParts = (anime.samehadakuUrl || '').split('/');
          const slug = anime.animeId || urlParts[urlParts.length - 1] || urlParts[urlParts.length - 2] || '';

          popularAnime.push({
            title: anime.title,
            slug: slug,
            status: "Popular",
            poster: anime.poster || 'https://via.placeholder.com/300x400?text=No+Image',
            otakudesu_url: anime.samehadakuUrl || '',
            rating: anime.score || 0
          });
        } catch (e) {
          console.error('Error parsing popular anime:', e, animeStr);
        }
      }
    }

    console.log('Fetched popular anime:', popularAnime.length);
    return { data: popularAnime };
  } catch (error) {
    console.error('Error fetching popular anime:', error);
    return { data: [] };
  }
};

const searchAnime = async (query) => {
  try {
    if (!query) return { data: [] };

    console.log('Searching anime with query:', query);
    const searchQuery = query.toLowerCase().trim();
    
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/search?q=${encodeURIComponent(searchQuery)}`, { headers });
    if (!response.ok) throw new Error('Failed to search anime');
    
    const responseData = await response.json();
    console.log('Raw search response:', responseData);

    const results = [];
    if (responseData.data && responseData.data.animeList && Array.isArray(responseData.data.animeList)) {
      for (const animeStr of responseData.data.animeList) {
        try {
          const anime = typeof animeStr === 'string' ?
            JSON.parse(animeStr.replace(/@{|}/, '')) :
            animeStr;

          results.push({
            title: anime.title,
            slug: anime.animeId || '',
            status: anime.status || 'Unknown',
            poster: anime.poster || 'https://via.placeholder.com/300x400?text=No+Image',
            otakudesu_url: anime.samehadakuUrl || '',
            rating: anime.score || 0
          });
        } catch (e) {
          console.error('Error parsing search result:', e, animeStr);
        }
      }
    }

    console.log(`Found ${results.length} results for "${query}"`);
    return { data: results };
  } catch (error) {
    console.error('Error searching anime:', error);
    return { data: [] };
  }
};

const fetchAllAnime = async () => {
  try {
    console.log('Fetching all anime from Samehadaku...');
    // Gunakan endpoint completed untuk all anime
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/completed`, { headers });
    if (!response.ok) throw new Error('Failed to fetch all anime');
    const responseData = await response.json();

    console.log('Raw Samehadaku completed response:', responseData);

    const allAnime = [];
    if (responseData.data && responseData.data.animeList && Array.isArray(responseData.data.animeList)) {
      for (const animeStr of responseData.data.animeList) {
        try {
          const anime = typeof animeStr === 'string' ? 
            JSON.parse(animeStr.replace(/@{|}/, '')) : 
            animeStr;

          const genreList = Array.isArray(anime.genreList) 
            ? anime.genreList.map(g => typeof g === 'object' ? g.title : g)
            : [];

          allAnime.push({
            title: anime.title,
            slug: anime.animeId || '',
            status: anime.status || "Unknown",
            poster: anime.poster || 'https://via.placeholder.com/300x400?text=No+Image',
            otakudesu_url: anime.samehadakuUrl || '',
            rating: anime.score || 0,
            genreList: genreList,
            synopsis: anime.synopsis || ''
          });
        } catch (e) {
          console.error('Error parsing anime:', e, animeStr);
        }
      }
    }

    console.log('Transformed all anime:', allAnime.length);
    return { data: allAnime };
  } catch (error) {
    console.error('Error fetching all anime:', error);
    return { data: [] };
  }
};

const fetchSamehadakuOngoing = async () => {
  try {
    console.log('Fetching ongoing anime...');
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/ongoing`, { headers });
    if (!response.ok) throw new Error('Failed to fetch Samehadaku ongoing anime');
    const responseData = await response.json();
    
    console.log('Raw ongoing response:', responseData);
    
    // Pastikan kita mengakses data dengan benar dari struktur response
    if (responseData.data && responseData.data.animeList && Array.isArray(responseData.data.animeList)) {
      const transformedData = responseData.data.animeList.map(anime => {
        // Parse string menjadi objek karena response datang dalam format string
        const animeObj = typeof anime === 'string' ? JSON.parse(anime.replace(/@{|}/, '')) : anime;
        const genreList = Array.isArray(animeObj.genreList) 
          ? animeObj.genreList.map(g => typeof g === 'object' ? g.title : g)
          : [];
          
        return {
          title: animeObj.title,
          poster: animeObj.poster,
          status: "Ongoing",
          rating: animeObj.score,
          episode_count: "Ongoing",
          newest_episode: "Ongoing",
          otakudesu_url: animeObj.samehadakuUrl,
          genreList: genreList
        };
      });

      console.log('Transformed ongoing data:', transformedData);
      return { data: transformedData };
    } else {
      console.error('Unexpected response structure:', responseData);
      return { data: [] };
    }
  } catch (error) {
    console.error('Error fetching Samehadaku ongoing:', error);
    return { data: [] };
  }
};

const fetchAnimeDetail = async (animeId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/detail/${animeId}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch anime detail');
    return await response.json();
  } catch (error) {
    console.error('Error fetching anime detail:', error);
    throw error;
  }
};

const fetchEpisodeDetail = async (episodeId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/episode/${episodeId}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch episode detail');
    return await response.json();
  } catch (error) {
    console.error('Error fetching episode detail:', error);
    throw error;
  }
};

const fetchServerLinks = async (episodeId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/anime/samehadaku/server/${episodeId}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch server links');
    return await response.json();
  } catch (error) {
    console.error('Error fetching server links:', error);
    throw error;
  }
};

export { 
  fetchHomeAnime, 
  fetchSchedule, 
  fetchPopularAnime, 
  searchAnime,
  fetchAllAnime,
  fetchSamehadakuOngoing,
  fetchAnimeDetail,
  fetchEpisodeDetail,
  fetchServerLinks,
  fetchGogoAnimeSearch,
  fetchGogoAnimeDetails,
  fetchGogoEpisodeStream,
  fetchKitsuAnimeDetails
};
