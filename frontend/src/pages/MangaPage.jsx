import React, { useState, useEffect } from "react";
import MangaCard from "../components/MangaCard";
import logo from "../assets/aysernii-logo.png";
import SearchBar from "../components/SearchBar";
import { Link } from "react-router-dom";
import {
  fetchLatestManga,
  fetchPopularManga,
  fetchTopManga,
  fetchMangaGenres,
  fetchColoredManga,
  fetchMangaRecommendations,
  searchManga,
} from "../services/mangaService";
import "../styles/Manga.css";

const MangaPage = () => {
  const [activeTab, setActiveTab] = useState("latest");
  const [manga, setManga] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    loadGenres();
    loadMangaData("latest");
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm) {
        handleSearch();
      } else {
        setShowSearch(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const loadGenres = async () => {
    const response = await fetchMangaGenres();
    setGenres(response.data || []);
  };

  const loadMangaData = async (type) => {
    setLoading(true);
    let response;

    switch (type) {
      case "latest":
        response = await fetchLatestManga();
        break;
      case "popular":
        response = await fetchPopularManga();
        break;
      case "top":
        response = await fetchTopManga();
        break;
      case "colored":
        response = await fetchColoredManga();
        break;
      case "recommendations":
        response = await fetchMangaRecommendations();
        break;
      default:
        response = await fetchLatestManga();
    }

    setManga(response.data || []);
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    const response = await searchManga(searchTerm);
    setSearchResults(response.data || []);
    setShowSearch(true);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    loadMangaData(tab);
    setShowSearch(false);
    setSearchTerm("");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <div className="animate-pulse text-white/90 flex items-center space-x-3">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] relative text-white">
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
              <Link to="/manga" className="text-purple-400 font-bold text-sm">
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="flex flex-col space-y-6">
          {/* Search Bar */}
          <div className="relative w-full max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Search manga..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-6 py-3 rounded-full bg-neutral-800/50 text-white/90 border border-purple-500/30 focus:outline-none focus:border-purple-500 placeholder-white/50"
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

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-3 justify-center">
            {["latest", "popular", "top", "colored", "recommendations"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`px-6 py-2 rounded-full transition-all ${
                    activeTab === tab
                      ? "bg-purple-500 text-white shadow-lg shadow-purple-500/30"
                      : "bg-neutral-800/50 text-white/70 hover:bg-neutral-700/50"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ),
            )}
          </div>

          {/* Genres */}
          <div className="flex flex-wrap gap-2 justify-center">
            {genres.slice(0, 10).map((genre, index) => (
              <span
                key={index}
                className="px-3 py-1 rounded-full text-sm bg-neutral-800/50 text-white/70 border border-purple-500/20 cursor-pointer hover:bg-purple-500/20 transition-all"
              >
                {genre}
              </span>
            ))}
            {genres.length > 10 && (
              <span className="px-3 py-1 rounded-full text-sm bg-purple-500/20 text-purple-400 border border-purple-500/30 cursor-pointer hover:bg-purple-500/30 transition-all">
                +{genres.length - 10} more
              </span>
            )}
          </div>

          {/* Manga Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6">
            {(showSearch ? searchResults : manga).map((item, index) => (
              <MangaCard
                key={item.slug || index}
                manga={item}
                onClick={() => {
                  // Handle manga click - will implement detail view later
                  console.log("Manga clicked:", item);
                }}
              />
            ))}
          </div>

          {/* Empty State */}
          {(showSearch ? searchResults : manga).length === 0 && (
            <div className="text-center text-white/70 py-12">
              No manga found{showSearch ? " matching your search" : ""}.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MangaPage;
