import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeaderCarousel from "./components/HeaderCarousel";
import SearchBar from "./components/SearchBar";
import StarAnimation from "./components/RainAnimation";
import logo from "./assets/aysernii-logo.png";
import { useScrollPosition } from "./hooks/useScrollPosition";
import { fetchHomeAnime, fetchPopularAnime } from "./services/animeService";
import AnimeCard from "./components/AnimeCard";

function App() {
  const scrollPosition = useScrollPosition();
  const [animeData, setAnimeData] = useState({
    ongoing_anime: [],
    complete_anime: [],
  });
  const [loading, setLoading] = useState(true);
  const [showNavbar, setShowNavbar] = useState(true);
  const [popularAnime, setPopularAnime] = useState([]);

  useEffect(() => {
    const handleHideNavbar = () => setShowNavbar(false);
    const handleShowNavbar = () => setShowNavbar(true);

    window.addEventListener("hideNavbar", handleHideNavbar);
    window.addEventListener("showNavbar", handleShowNavbar);

    return () => {
      window.removeEventListener("hideNavbar", handleHideNavbar);
      window.removeEventListener("showNavbar", handleShowNavbar);
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [homeData, popularData] = await Promise.all([
          fetchHomeAnime(),
          fetchPopularAnime(),
        ]);

        const ongoing = homeData?.data?.ongoing_anime || [];
        const complete = homeData?.data?.complete_anime || [];
        const popular = popularData?.data || [];

        setAnimeData({
          ongoing_anime: ongoing.slice(0, 12),
          complete_anime: complete.slice(0, 12),
        });
        setPopularAnime(popular.slice(0, 12));
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <div className="text-white text-xl font-medium animate-pulse tracking-widest uppercase">
            SYDNEY ANIME
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] relative text-white selection:bg-blue-500 selection:text-white">
      <StarAnimation />

      <header className="relative">
        <nav
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ${
            scrollPosition > 100 ? "scale-90 -translate-y-2" : ""
          } ${showNavbar ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        >
          <div
            className={`backdrop-blur-xl rounded-full pr-6 pl-8 py-3 border border-white/10 shadow-2xl transition-all duration-300 ${
              scrollPosition > 100
                ? "bg-black/60 shadow-blue-500/5"
                : "bg-black/40"
            }`}
          >
            <div className="flex items-center space-x-10">
              <Link
                to="/"
                className="transform hover:scale-110 transition-transform shrink-0"
              >
                <img
                  src={logo}
                  alt="Logo"
                  className="h-9 w-9 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                />
              </Link>
              <div className="flex items-center space-x-8">
                <Link
                  to="/"
                  className="text-blue-400 font-bold text-sm tracking-wide uppercase"
                >
                  Home
                </Link>
                <Link
                  to="/schedule"
                  className="text-white/60 hover:text-white transition-all text-sm font-medium tracking-wide uppercase"
                >
                  Jadwal
                </Link>
                <Link
                  to="/gallery"
                  className="text-white/60 hover:text-white transition-all text-sm font-medium tracking-wide uppercase"
                >
                  Galeri
                </Link>
                <Link
                  to="/manga"
                  className="text-white/60 hover:text-white transition-all text-sm font-medium tracking-wide uppercase"
                >
                  Manga
                </Link>
                <Link
                  to="/all-anime"
                  className="text-white/60 hover:text-white transition-all text-sm font-medium tracking-wide uppercase"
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
        <HeaderCarousel />
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-32">
        {/* Latest Update (Ongoing) */}
        <section id="ongoing" className="animate-fade-in">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-4">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-1.5 bg-green-500 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">
                  Latest <span className="text-green-500">Updates</span>
                </h2>
                <p className="text-gray-500 text-xs font-bold tracking-widest uppercase">
                  Ongoing Series
                </p>
              </div>
            </div>
            <Link
              to="/all-anime"
              className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs font-bold tracking-widest uppercase transition-all hover:translate-x-2"
            >
              View All &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {animeData.ongoing_anime.map((anime) => (
              <AnimeCard
                key={anime.slug || anime.title}
                anime={{ ...anime, type: "ongoing" }}
              />
            ))}
          </div>
        </section>

        {/* Popular Anime */}
        <section id="popular" className="animate-fade-in">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-4">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-1.5 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.5)]"></div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">
                  Popular <span className="text-orange-500">Anime</span>
                </h2>
                <p className="text-gray-500 text-xs font-bold tracking-widest uppercase">
                  Trending Now
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {popularAnime.map((anime) => (
              <AnimeCard
                key={anime.slug || anime.title}
                anime={{ ...anime, type: "popular" }}
              />
            ))}
          </div>
        </section>

        {/* Finished Anime (Complete) */}
        <section id="complete" className="animate-fade-in">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-4">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-1.5 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">
                  Finished <span className="text-blue-500">Anime</span>
                </h2>
                <p className="text-gray-500 text-xs font-bold tracking-widest uppercase">
                  Completed Series
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {animeData.complete_anime.map((anime) => (
              <AnimeCard
                key={anime.slug || anime.title}
                anime={{ ...anime, type: "complete" }}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 text-center">
        <p className="text-gray-500 text-xs font-bold tracking-widest uppercase">
          &copy; 2026 AyserNii Anime. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default App;
