import React, { useState, useEffect, useMemo } from "react";
import {
  fetchAnimeDetail,
  fetchEpisodeDetail,
  fetchServerLinks,
} from "../services/animeService";

const AnimeDetail = ({ anime, onClose }) => {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("desc"); // 'asc' or 'desc'
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [videoServers, setVideoServers] = useState([]);
  const [selectedServer, setSelectedServer] = useState(null);
  const [loadingServers, setLoadingServers] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      try {
        setLoading(true);
        // Assuming anime.slug or anime.animeId is used as the ID
        const animeId =
          anime.slug ||
          anime.animeId ||
          anime.otakudesu_url?.split("/").filter(Boolean).pop();
        const response = await fetchAnimeDetail(animeId);
        setDetail(response.data);
      } catch (error) {
        console.error("Error loading anime details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (anime) loadDetail();
  }, [anime]);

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
      const episodeId = episode.episodeId || episode.slug;
      const serversResponse = await fetchServerLinks(episodeId);
      setVideoServers(serversResponse.data || []);
      if (serversResponse.data?.length > 0) {
        setSelectedServer(serversResponse.data[0]);
      }
    } catch (error) {
      console.error("Error loading servers:", error);
    } finally {
      setLoadingServers(false);
    }
  };

  if (!anime) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-5xl max-h-[90vh] bg-neutral-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-[110] p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-all"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Left Side: Poster & Info */}
        <div className="w-full md:w-1/3 bg-neutral-950 overflow-y-auto scrollbar-hide">
          <div className="relative aspect-[3/4]">
            <img
              src={detail?.poster || anime.poster}
              alt={anime.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
          </div>
          <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold text-white leading-tight">
              {detail?.title || anime.title}
            </h2>

            <div className="flex flex-wrap gap-2">
              {(detail?.genreList || anime.genreList || []).map(
                (genre, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs rounded-full"
                  >
                    {typeof genre === "object" ? genre.title : genre}
                  </span>
                ),
              )}
            </div>

            <div className="text-gray-400 text-sm leading-relaxed line-clamp-[8] hover:line-clamp-none transition-all duration-300">
              {detail?.synopsis || "No synopsis available."}
            </div>

            <div className="pt-4 border-t border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 uppercase tracking-wider">
                  Status
                </span>
                <span className="text-white font-medium">
                  {detail?.status || anime.status}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 uppercase tracking-wider">
                  Episodes
                </span>
                <span className="text-white font-medium">
                  {detail?.episodeList?.length || anime.episode_count || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Video & Episodes */}
        <div className="flex-1 overflow-y-auto bg-neutral-900 border-l border-white/5 flex flex-col">
          {/* Video Player Section */}
          <div className="aspect-video bg-black relative group">
            {selectedServer ? (
              <iframe
                src={selectedServer.url}
                className="w-full h-full"
                allowFullScreen
                title="Anime player"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 px-10 text-center">
                <svg
                  className="w-16 h-16 mb-4 opacity-20"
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-sm font-medium">
                  Select an episode to start watching
                </p>
              </div>
            )}
            {loadingServers && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* Server Selector */}
          {videoServers.length > 0 && (
            <div className="p-4 bg-black/30 border-b border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-hide">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest mr-2">
                Servers:
              </span>
              {videoServers.map((server, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedServer(server)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    selectedServer?.url === server.url
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {server.title || `Server ${idx + 1}`}
                </button>
              ))}
            </div>
          )}

          {/* Episode List Section */}
          <div className="flex-1 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white flex items-center">
                Episodes
                <span className="ml-3 px-2 py-0.5 bg-neutral-800 rounded text-[10px] text-gray-400">
                  {detail?.episodeList?.length || 0}
                </span>
              </h3>
              <div className="flex items-center bg-white/5 rounded-xl p-1">
                <button
                  onClick={() => setSortOrder("asc")}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${sortOrder === "asc" ? "bg-blue-600 text-white shadow-lg" : "text-gray-500 hover:text-white"}`}
                >
                  ASC
                </button>
                <button
                  onClick={() => setSortOrder("desc")}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${sortOrder === "desc" ? "bg-blue-600 text-white shadow-lg" : "text-gray-500 hover:text-white"}`}
                >
                  DESC
                </button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[4/1] bg-white/5 rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {episodes.map((ep, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleEpisodeClick(ep)}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all truncate text-center ${
                      selectedEpisode?.episodeNumber === ep.episodeNumber
                        ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20 translate-y-[-2px]"
                        : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/10"
                    }`}
                  >
                    EP {ep.episodeNumber || idx + 1}
                  </button>
                ))}
              </div>
            )}

            {!loading && episodes.length === 0 && (
              <div className="text-center py-10 text-gray-500 text-sm">
                No episodes found for this anime.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimeDetail;
