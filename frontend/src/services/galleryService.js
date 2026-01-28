import axios from 'axios';

const API_BASE_URL = "https://www.sankavollerei.com";

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  "Accept": "application/json"
};

export const fetchGalleryImages = async () => {
  try {
    // Fetch both home and popular anime data
    const [homeResponse, popularResponse] = await Promise.all([
      fetch(`${API_BASE_URL}/anime/home`, { headers }),
      fetch(`${API_BASE_URL}/anime/stream/popular`, { headers })
    ]);

    const homeData = await homeResponse.json();
    const popularData = await popularResponse.json();

    // Combine all anime data
    const allAnime = [
      ...(homeData?.data?.ongoing_anime || []),
      ...(homeData?.data?.complete_anime || []),
      ...(popularData?.data || [])
    ];

    // Remove duplicates based on slug
    const uniqueAnime = Array.from(new Map(allAnime.map(item => [item.slug, item])).values());

    // Transform the data for gallery display
    return uniqueAnime.map(anime => ({
      id: anime.slug,
      title: anime.title,
      imageUrl: anime.poster,
      description: anime.current_episode 
        ? `Current Episode: ${anime.current_episode}`
        : `Episodes: ${anime.episode_count || 'N/A'}`,
      type: anime.type || 'TV',
      rating: anime.rating || 'N/A',
      status: anime.current_episode ? 'ongoing' : 'completed'
    }));
  } catch (error) {
    console.error('Error fetching gallery images:', error);
    return [];
  }
};