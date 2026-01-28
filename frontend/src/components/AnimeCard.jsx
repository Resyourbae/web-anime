import { useNavigate } from "react-router-dom";

const AnimeCard = ({ anime }) => {
  const navigate = useNavigate();
  const isOngoing = anime.status === "Ongoing" || anime.type === "ongoing";
  const isPopular = anime.status === "Popular" || anime.type === "popular";

  const handleNavigate = () => {
    const slug =
      anime.slug ||
      anime.title
        .toLowerCase()
        .replace(/ /g, "-")
        .replace(/[^\w-]/g, "");
    navigate(`/anime/${slug}`);
  };

  return (
    <div
      onClick={handleNavigate}
      className="group relative bg-neutral-900 rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 border border-white/5 active:scale-95"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={
            anime.poster || "https://via.placeholder.com/300x400?text=No+Image"
          }
          alt={anime.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />

        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {isOngoing && (
            <span className="px-3 py-1 bg-green-500/90 backdrop-blur-md text-white text-[10px] font-bold rounded-lg shadow-lg">
              ONGOING
            </span>
          )}
          {isPopular && (
            <span className="px-3 py-1 bg-orange-500/90 backdrop-blur-md text-white text-[10px] font-bold rounded-lg shadow-lg">
              POPULAR
            </span>
          )}
        </div>

        {/* Rating Badge */}
        {anime.rating && (
          <div className="absolute top-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center space-x-1">
            <svg
              className="w-3 h-3 text-yellow-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-white text-[10px] font-medium">
              {anime.rating}
            </span>
          </div>
        )}

        {/* Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-3 shadow-2xl">
            <h3 className="text-white font-bold text-sm line-clamp-2 leading-tight group-hover:text-blue-400 transition-colors">
              {anime.title}
            </h3>
            <div className="mt-2 flex items-center justify-between pointer-events-none">
              <span className="text-gray-300 text-[10px] font-medium">
                {anime.episode_count || anime.current_episode || "N/A"}
              </span>
              <div className="flex -space-x-1">
                {/* Mini genre tags could go here */}
                <span className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                  Details &rarr;
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimeCard;
