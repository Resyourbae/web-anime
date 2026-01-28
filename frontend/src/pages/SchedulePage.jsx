import React from "react";
import WeeklySchedule from "../components/WeeklySchedule";
import RainAnimation from "../components/RainAnimation";
import logo from "../assets/aysernii-logo.png";
import SearchBar from "../components/SearchBar";
import { Link } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs";

const SchedulePage = () => {
  return (
    <div className="min-h-screen bg-[#111111] relative text-white">
      <RainAnimation />

      {/* Navbar Placeholder/Shared Navigation */}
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
                className="text-yellow-400 font-bold text-sm"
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <Breadcrumbs />

        <div className="flex flex-col items-center mb-12 text-center">
          <h1 className="text-4xl sm:text-6xl font-black text-white mb-4 tracking-tighter uppercase italic drop-shadow-2xl">
            WEEKLY{" "}
            <span className="text-yellow-500 underline decoration-yellow-500/30">
              SCHEDULE
            </span>
          </h1>
          <p className="text-gray-400 max-w-lg text-sm sm:text-base font-medium tracking-wide">
            Jadwal rilis anime terbaru setiap harinya. Jangan sampai
            ketinggalan!
          </p>
        </div>

        <WeeklySchedule />
      </div>
    </div>
  );
};

export default SchedulePage;
