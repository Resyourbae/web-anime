const API_BASE_URL = "https://api.jikan.moe/v4";

const headers = {
  "Accept": "application/json"
};

export const fetchLatestManga = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/manga?order_by=favorites&sort=desc&limit=24&sfw=true`, { headers });
    const data = await response.json();
    const processedData = data.data.map(manga => ({
      id: manga.mal_id,
      title: manga.title,
      coverImage: manga.images.jpg.large_image_url || manga.images.jpg.image_url,
      latestChapter: manga.chapters,
      score: manga.score,
      type: manga.type,
      status: manga.status
    }));
    return { data: processedData };
  } catch (error) {
    console.error('Error fetching latest manga:', error);
    return { data: [] };
  }
};

export const fetchPopularManga = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/top/manga?filter=publishing&limit=24&sfw=true`, { headers });
    const data = await response.json();
    const processedData = data.data.map(manga => ({
      id: manga.mal_id,
      title: manga.title,
      coverImage: manga.images.jpg.large_image_url || manga.images.jpg.image_url,
      rating: manga.score,
      latestChapter: manga.chapters,
      type: manga.type,
      status: manga.status
    }));
    return { data: processedData };
  } catch (error) {
    console.error('Error fetching popular manga:', error);
    return { data: [] };
  }
};

export const fetchMangaByType = async (type) => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/only/${type}`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching ${type}:`, error);
    return { data: [] };
  }
};

export const fetchTopManga = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/top`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching top manga:', error);
    return { data: [] };
  }
};

export const fetchAllManga = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/list`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching manga list:', error);
    return { data: [] };
  }
};

export const searchManga = async (query) => {
  try {
    const response = await fetch(`${API_BASE_URL}/manga?q=${encodeURIComponent(query)}&sfw=true&limit=5`, { headers });
    const data = await response.json();
    const processedData = data.data.map(manga => ({
      id: manga.mal_id,
      title: manga.title,
      coverImage: manga.images.jpg.large_image_url || manga.images.jpg.image_url,
      type: manga.type,
      score: manga.score,
      status: manga.status
    }));
    return { data: processedData };
  } catch (error) {
    console.error('Error searching manga:', error);
    return { data: [] };
  }
};

export const fetchMangaGenres = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/genres`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching manga genres:', error);
    return { data: [] };
  }
};

export const fetchMangaByGenre = async (genre) => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/genre/${genre}`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching manga by genre:', error);
    return { data: [] };
  }
};

export const fetchMangaDetail = async (slug) => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/detail/${slug}`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching manga detail:', error);
    return null;
  }
};

export const fetchMangaChapter = async (slug) => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/chapter/${slug}`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching manga chapter:', error);
    return null;
  }
};

export const fetchMangaRecommendations = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/recomen`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching manga recommendations:', error);
    return { data: [] };
  }
};

export const fetchColoredManga = async (page = 1) => {
  try {
    const response = await fetch(`${API_BASE_URL}/comic/bacakomik/komikberwarna/${page}`, { headers });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching colored manga:', error);
    return { data: [] };
  }
};