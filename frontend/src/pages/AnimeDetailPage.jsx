import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  fetchAnimeDetail,
  fetchServerLinks,
  fetchGogoAnimeSearch,
  fetchGogoAnimeDetails,
  fetchGogoEpisodeStream,
} from "../services/animeService";
import Breadcrumbs from "../components/Breadcrumbs";
import RainAnimation from "../components/RainAnimation";
import logo from "../assets/aysernii-logo.png";
import SearchBar from "../components/SearchBar";

const AnimeDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [videoServers, setVideoServers] = useState([]);
  const [selectedServer, setSelectedServer] = useState(null);
  const [loadingServers, setLoadingServers] = useState(false);
  const [imageErrors, setImageErrors] = useState({
    banner: false,
    poster: false,
  });

  const isValid = (text) => {
    if (!text || typeof text !== "string") return false;
    const lower = text.toLowerCase();
    if (lower.includes("no synopsis")) return false;
    if (lower === "n/a" || lower === "unknown" || lower === "-") return false;
    return text.trim().length > 10; // Simple length check for useful info
  };

  // GogoAnime and Kitsu state
  const [gogoResults, setGogoResults] = useState([]);
  const [kitsuDetail, setKitsuDetail] = useState(null);
  const [loadingGogo, setLoadingGogo] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      try {
        setLoading(true);
        // Clear previous state to avoid stale data
        setDetail(null);
        setKitsuDetail(null);
        setGogoResults([]);

        const response = await fetchAnimeDetail(slug);
        const samehaData = response.data || {};
        const titleToSearch = samehaData.title || slug.replace(/-/g, " ");

        setDetail(samehaData);

        // Enrich with Kitsu metadata - try title first, then slug
        let kitsuData = null;

        // Always try Kitsu if Samehadaku info is thin
        const needsMoreInfo =
          !isValid(samehaData.synopsis) || !samehaData.poster;

        if (samehaData.title) {
          kitsuData = await fetchKitsuAnimeDetails(samehaData.title);
        }

        if (!kitsuData || needsMoreInfo) {
          const fallbackKitsu = await fetchKitsuAnimeDetails(
            slug.replace(/-/g, " "),
          );
          if (fallbackKitsu) kitsuData = fallbackKitsu;
        }

        setKitsuDetail(kitsuData);

        // Search Gogo for streaming backup - ensure we have something to search for
        if (titleToSearch || samehaData.title) {
          searchGogo(titleToSearch || samehaData.title, samehaData);
        }
      } catch (error) {
        console.error("Error loading anime details:", error);
        // Even if Samehadaku fails, trigger Kitsu with the slug
        const kitsuData = await fetchKitsuAnimeDetails(slug.replace(/-/g, " "));
        setKitsuDetail(kitsuData);
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadDetail();
  }, [slug]);

  const searchGogo = async (title, samehaData) => {
    setLoadingGogo(true);
    try {
      const results = await fetchGogoAnimeSearch(title);
      setGogoResults(results || []);

      // Use the passed samehaData to avoid race condition/stale state
      const hasEpisodes =
        samehaData?.episodeList && samehaData.episodeList.length > 0;

      if (!hasEpisodes && results && results.length > 0) {
        loadGogoEpisodes(results[0].animeId);
      }
    } catch (err) {
      console.error("Gogo search error:", err);
    } finally {
      setLoadingGogo(false);
    }
  };

  const loadGogoEpisodes = async (animeId) => {
    try {
      setLoadingServers(true);
      const gogoDetail = await fetchGogoAnimeDetails(animeId);
      if (gogoDetail && gogoDetail.episodes) {
        // Map Gogo episodes to Samehadaku format for the list
        const mappedEpisodes = gogoDetail.episodes.map((ep) => ({
          episodeNumber: ep.episodeNum,
          episodeId: ep.episodeId, // Gogo specific
          isGogo: true,
        }));
        setDetail((prev) => ({
          ...prev,
          episodeList: mappedEpisodes,
        }));
      }
    } catch (err) {
      console.error("Error loading Gogo episodes:", err);
    } finally {
      setLoadingServers(false);
    }
  };

  const episodes = useMemo(() => {
    if (!detail?.episodeList) return [];
    const sorted = [...detail.episodeList];
    return sortOrder === "asc"
      ? sorted.sort(
          (a, b) =>
            (parseInt(a.episodeNumber) || 0) - (parseInt(b.episodeNumber) || 0),
        )
      : sorted.sort(
          (a, b) =>
            (parseInt(b.episodeNumber) || 0) - (parseInt(a.episodeNumber) || 0),
        );
  }, [detail, sortOrder]);

  const handleEpisodeClick = async (episode) => {
    try {
      setLoadingServers(true);
      setSelectedEpisode(episode);

      const playerElement = document.getElementById("anime-player");
      if (playerElement) {
        playerElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      if (episode.isGogo) {
        const streamData = await fetchGogoEpisodeStream(episode.episodeId);
        if (streamData && streamData.Referer) {
          const gogoServer = {
            title: "Backup Server (Gogo)",
            url: streamData.Referer,
          };
          setVideoServers([gogoServer]);
          setSelectedServer(gogoServer);
        } else {
          console.error("Gogo stream data missing Referer");
          alert("Gogo backup stream failed. Please try another episode.");
        }
      } else {
        const episodeId = episode.episodeId || episode.slug;
        const serversResponse = await fetchServerLinks(episodeId);
        const servers = serversResponse.data || [];
        setVideoServers(servers);

        if (servers.length > 0) {
          // Robust selection: try to find a server that looks like an embed
          const bestServer =
            servers.find(
              (s) => s.url?.includes("embed") || s.url?.includes("iframe"),
            ) || servers[0];
          setSelectedServer(bestServer);
        } else {
          alert(
            "Episode ini belum tersedia di server Samehadaku. Coba cek GogoAnime backup di bawah.",
          );
        }
      }
    } catch (error) {
      console.error("Error loading servers:", error);
    } finally {
      setLoadingServers(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] relative text-white">
      <RainAnimation />

      {/* Navbar Shared */}
      <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="backdrop-blur-md rounded-full pr-6 pl-8 py-3 border border-white/10 shadow-lg bg-black/50">
          <div className="flex items-center space-x-8">
            <Link
              to="/"
              className="transform hover:scale-110 transition-transform shrink-0"
            >
              <img src={logo} alt="Logo" className="h-8 w-8" />
            </Link>
            <div className="flex items-center space-x-8">
              <Link
                to="/"
                className="text-white/70 hover:text-white transition-all text-sm font-medium"
              >
                Home
              </Link>
              <Link
                to="/schedule"
                className="text-white/70 hover:text-white transition-all text-sm font-medium"
              >
                Jadwal
              </Link>
              <Link
                to="/gallery"
                className="text-white/70 hover:text-white transition-all text-sm font-medium"
              >
                Galeri
              </Link>
              <Link
                to="/manga"
                className="text-white/70 hover:text-white transition-all text-sm font-medium"
              >
                Manga
              </Link>
              <Link
                to="/all-anime"
                className="text-white/70 hover:text-white transition-all text-sm font-medium"
              >
                All Anime
              </Link>
            </div>
            <div className="ml-4 mr-2">
              <SearchBar />
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-4">
        <Breadcrumbs />
      </div>

      {/* Cinematic Banner */}
      <div className="relative h-[400px] w-full overflow-hidden bg-[#111111]">
        <div className="absolute inset-0 z-0">
          <img
            src={
              imageErrors.banner
                ? "https://images.unsplash.com/photo-1578632292335-df3abbb0d586?q=80&w=2000&auto=format&fit=crop"
                : kitsuDetail?.attributes?.coverImage?.large ||
                  kitsuDetail?.attributes?.posterImage?.original ||
                  detail?.poster ||
                  "https://images.unsplash.com/photo-1578632292335-df3abbb0d586?q=80&w=2000&auto=format&fit=crop"
            }
            alt="Banner"
            className={`w-full h-full object-cover opacity-50 transition-all duration-1000 ${
              !kitsuDetail?.attributes?.coverImage?.large &&
              (kitsuDetail?.attributes?.posterImage?.original || detail?.poster)
                ? "blur-xl scale-125"
                : "blur-[2px] scale-110"
            }`}
            onError={() =>
              setImageErrors((prev) => ({ ...prev, banner: true }))
            }
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/80 to-transparent shadow-inner" />

          {/* Subtle loading pulse if no images yet */}
          {!kitsuDetail && !detail?.poster && !imageErrors.banner && (
            <div className="absolute inset-0 bg-blue-500/5 animate-pulse" />
          )}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex items-end pb-12">
          <div className="flex flex-col md:flex-row items-end gap-8 w-full">
            {/* Poster Overlay */}
            <div className="hidden md:block w-48 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10 shrink-0 transform -translate-y-4 bg-neutral-800">
              <img
                src={
                  imageErrors.poster
                    ? "https://via.placeholder.com/300x450?text=No+Poster"
                    : detail?.poster ||
                      kitsuDetail?.attributes?.posterImage?.large ||
                      kitsuDetail?.attributes?.posterImage?.medium ||
                      "https://via.placeholder.com/300x450?text=No+Poster"
                }
                alt={detail?.title || "Poster"}
                className="w-full h-full object-cover"
                onError={() =>
                  setImageErrors((prev) => ({ ...prev, poster: true }))
                }
              />
            </div>

            <div className="flex-1 space-y-4 pb-4">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-blue-600 text-[10px] font-black uppercase tracking-widest rounded-md">
                  {detail?.status ||
                    kitsuDetail?.attributes?.status ||
                    "Ongoing"}
                </span>
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md text-[10px] font-black uppercase tracking-widest rounded-md border border-white/10">
                  {kitsuDetail?.attributes?.averageRating
                    ? `⭐ ${kitsuDetail.attributes.averageRating}%`
                    : detail?.rating
                      ? `⭐ ${detail.rating}`
                      : "Rating N/A"}
                </span>
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md text-[10px] font-black uppercase tracking-widest rounded-md border border-white/10">
                  {kitsuDetail?.attributes?.subtype || detail?.type || "TV"}
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white leading-tight uppercase italic tracking-tighter drop-shadow-2xl">
                {detail?.title ||
                  kitsuDetail?.attributes?.titles?.en ||
                  kitsuDetail?.attributes?.titles?.en_jp ||
                  slug.replace(/-/g, " ")}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left Side: Detail & Info */}
          <div className="w-full lg:w-1/3 space-y-8">
            <div className="md:hidden relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
              <img
                src={
                  imageErrors.poster
                    ? "https://via.placeholder.com/300x450?text=No+Poster"
                    : detail?.poster ||
                      kitsuDetail?.attributes?.posterImage?.large ||
                      kitsuDetail?.attributes?.posterImage?.medium ||
                      "https://via.placeholder.com/300x450?text=No+Poster"
                }
                alt={detail?.title || "Poster"}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={() =>
                  setImageErrors((prev) => ({ ...prev, poster: true }))
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent opacity-60" />
            </div>

            <div className="space-y-6">
              <h1 className="md:hidden text-3xl font-black text-white leading-tight uppercase italic tracking-tighter">
                {detail?.title ||
                  kitsuDetail?.attributes?.titles?.en ||
                  kitsuDetail?.attributes?.titles?.en_jp ||
                  slug.replace(/-/g, " ")}
              </h1>

              <div className="flex flex-wrap gap-2">
                {(
                  detail?.genreList ||
                  kitsuDetail?.attributes?.categories?.data ||
                  []
                ).map((genre, idx) => {
                  const genreTitle =
                    typeof genre === "object"
                      ? genre.title || genre.attributes?.title
                      : genre;
                  return (
                    <span
                      key={idx}
                      className="px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest rounded-full"
                    >
                      {genreTitle}
                    </span>
                  );
                })}
              </div>

              <div className="p-6 bg-white/5 rounded-2xl border border-white/5 text-gray-400 text-sm leading-relaxed backdrop-blur-sm max-h-[300px] overflow-y-auto scrollbar-hide">
                {isValid(detail?.synopsis)
                  ? detail.synopsis
                  : isValid(kitsuDetail?.attributes?.synopsis)
                    ? kitsuDetail.attributes.synopsis
                    : "No synopsis available for this title. Please check back later or try our backup sources."}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 backdrop-blur-md">
                  <span className="block text-[10px] text-gray-500 uppercase tracking-widest mb-1">
                    Status
                  </span>
                  <span className="text-white font-bold uppercase truncate">
                    {isValid(detail?.status)
                      ? detail?.status
                      : kitsuDetail?.attributes?.status || "Ongoing"}
                  </span>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 backdrop-blur-md">
                  <span className="block text-[10px] text-gray-500 uppercase tracking-widest mb-1">
                    Episodes
                  </span>
                  <span className="text-white font-bold">
                    {detail?.episodeList?.length ||
                      kitsuDetail?.attributes?.episodeCount ||
                      "Ongoing"}
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => {
                    const scrollTarget =
                      document.getElementById("episodes-section");
                    scrollTarget?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-blue-600/30 transition-all active:scale-95"
                >
                  Watch Now
                </button>
              </div>
            </div>
          </div>

          {/* Right Side: Player & Episodes */}
          <div className="flex-1 space-y-8">
            {/* Player Container */}
            <div
              id="anime-player"
              className="aspect-video bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group"
            >
              {selectedServer ? (
                <div className="w-full h-full relative">
                  <iframe
                    src={selectedServer.url}
                    className="w-full h-full"
                    allowFullScreen
                    title="Anime player"
                  />
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a
                      href={selectedServer.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-black/60 backdrop-blur-md border border-white/20 rounded-lg text-xs font-bold hover:bg-white/20 transition-all flex items-center gap-2"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                      External Player
                    </a>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 px-10 text-center">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                    <svg
                      className="w-10 h-10 opacity-30"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                      />
                    </svg>
                  </div>
                  <p className="text-lg font-bold text-white mb-2">
                    Ready to Watch?
                  </p>
                  <p className="text-sm">
                    Silahkan pilih episode di bawah untuk mulai streaming.
                  </p>
                </div>
              )}
              {loadingServers && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>

            {/* Server List */}
            {videoServers.length > 0 && (
              <div className="p-6 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-4 w-1 bg-blue-500 rounded-full"></div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">
                    Streaming Servers
                  </h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {videoServers.map((server, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedServer(server)}
                      className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all ${
                        selectedServer?.url === server.url
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-2 ring-blue-400/50"
                          : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5"
                      }`}
                    >
                      {server.title || `SERVER ${idx + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Episode List */}
            <div
              id="episodes-section"
              className="p-8 bg-white/5 rounded-[2rem] border border-white/5 backdrop-blur-sm"
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8 cursor-default">
                <div className="flex items-center gap-4">
                  <h3 className="text-2xl font-black text-white italic lowercase tracking-tighter">
                    episodes
                  </h3>
                  <span className="px-3 py-1 bg-blue-600/20 text-blue-500 text-[10px] font-black rounded-lg">
                    {detail?.episodeList?.length ||
                      kitsuDetail?.attributes?.episodeCount ||
                      0}{" "}
                    TOTAL
                  </span>
                </div>
                <div className="flex items-center bg-black/30 p-1.5 rounded-2xl border border-white/5">
                  <button
                    onClick={() => setSortOrder("asc")}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${
                      sortOrder === "asc"
                        ? "bg-blue-600 text-white shadow-lg"
                        : "text-gray-500 hover:text-white"
                    }`}
                  >
                    oldest
                  </button>
                  <button
                    onClick={() => setSortOrder("desc")}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${
                      sortOrder === "desc"
                        ? "bg-blue-600 text-white shadow-lg"
                        : "text-gray-500 hover:text-white"
                    }`}
                  >
                    latest
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-3">
                {episodes.map((ep, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleEpisodeClick(ep)}
                    className={`p-4 rounded-2xl border text-[11px] font-black tracking-widest transition-all text-center uppercase ${
                      selectedEpisode?.episodeNumber === ep.episodeNumber
                        ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/30 -translate-y-1"
                        : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white hover:border-white/10"
                    }`}
                  >
                    EP {ep.episodeNumber || idx + 1}
                    {ep.isGogo && (
                      <span className="block text-[8px] text-blue-400/50 mt-1">
                        GOGO
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {episodes.length === 0 && loadingGogo && (
                <div className="flex flex-col items-center justify-center py-10 space-y-4">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs font-black uppercase tracking-widest text-blue-500/60 animate-pulse">
                    Mencari Backup Source...
                  </p>
                </div>
              )}

              {episodes.length === 0 && !loadingGogo && (
                <div className="text-center py-10 text-gray-500 text-sm font-black uppercase tracking-widest italic opacity-40">
                  No episodes found.
                </div>
              )}
            </div>

            {/* GogoAnime Backup Section */}
            {gogoResults.length > 0 && (
              <div className="p-8 bg-black/20 rounded-[2rem] border border-white/5 border-dashed">
                <div className="flex items-center gap-4 mb-6">
                  <h3 className="text-sm font-black text-blue-400/60 tracking-widest uppercase">
                    Alt Streaming Sources (Gogo)
                  </h3>
                </div>
                <div className="flex flex-wrap gap-4">
                  {gogoResults.slice(0, 3).map((res, i) => (
                    <div
                      key={i}
                      className="text-xs text-gray-500 bg-white/5 px-4 py-2 rounded-xl border border-white/5 italic"
                    >
                      {res.animeTitle}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimeDetailPage;
