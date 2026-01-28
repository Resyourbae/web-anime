import { useState, useEffect } from "react";
import {
  fetchAllAnime,
  fetchSamehadakuOngoing,
} from "../services/animeService";
import AnimeCard from "./AnimeCard";
import AnimeDetail from "./AnimeDetail";
import RainAnimation from "./RainAnimation";
import logo from "../assets/aysernii-logo.png";
import SearchBar from "./SearchBar";
import { Link } from "react-router-dom";

import Breadcrumbs from "./Breadcrumbs";

const AllAnime = () => {
  const [allAnime, setAllAnime] = useState([]);
  const [ongoingAnime, setOngoingAnime] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [allData, ongoingData] = await Promise.all([
          fetchAllAnime(),
          fetchSamehadakuOngoing(),
        ]);

        setAllAnime(allData.data || []);
        setOngoingAnime(ongoingData.data || []);
        setError(null);
      } catch (err) {
        setError("Failed to fetch anime data. Please try again later.");
        console.error("Error fetching anime:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredAnime = (activeTab === "all" ? allAnime : ongoingAnime).filter(
    (anime) => anime.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (isLoading) {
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
              <Link to="/all-anime" className="text-blue-400 font-bold text-sm">
                All Anime
              </Link>
            </div>
            <div className="ml-4 mr-2">
              <SearchBar />
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <Breadcrumbs />

        <div className="flex flex-col items-center mb-16 text-center">
          <h1 className="text-4xl sm:text-6xl font-black text-white mb-6 tracking-tighter uppercase italic drop-shadow-2xl">
            ALL{" "}
            <span className="text-blue-500 underline decoration-blue-500/30">
              ANIME
            </span>
          </h1>

          <div className="flex flex-col md:flex-row items-center gap-6 w-full max-w-2xl">
            <div className="relative flex-1 w-full">
              <input
                type="text"
                placeholder="Search database..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-all text-sm font-bold tracking-widest uppercase backdrop-blur-sm"
              />
            </div>
            <div className="flex items-center bg-white/5 p-1 rounded-2xl border border-white/10 shrink-0 backdrop-blur-sm">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-6 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${
                  activeTab === "all"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-gray-500 hover:text-white"
                }`}
              >
                Finished ({allAnime.length})
              </button>
              <button
                onClick={() => setActiveTab("ongoing")}
                className={`px-6 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${
                  activeTab === "ongoing"
                    ? "bg-green-600 text-white shadow-lg shadow-green-600/20"
                    : "text-gray-500 hover:text-white"
                }`}
              >
                Ongoing ({ongoingAnime.length})
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8">
          {filteredAnime.map((anime, index) => (
            <div
              key={anime.slug || index}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <AnimeCard anime={anime} />
            </div>
          ))}
        </div>

        {filteredAnime.length === 0 && (
          <div className="text-center py-20 text-gray-500 font-bold uppercase tracking-widest">
            No anime found in the records.
          </div>
        )}
      </div>
    </div>
  );
};

export default AllAnime;
