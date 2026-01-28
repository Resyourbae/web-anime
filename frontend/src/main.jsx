import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import MangaPage from "./components/MangaPage";
import AllAnime from "./components/AllAnime";

import SchedulePage from "./pages/SchedulePage";
import GalleryPage from "./pages/GalleryPage";
import AnimeDetailPage from "./pages/AnimeDetailPage";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/manga" element={<MangaPage />} />
        <Route path="/all-anime" element={<AllAnime />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/anime/:slug" element={<AnimeDetailPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
