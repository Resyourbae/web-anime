import { useState, useEffect } from "react";

import nibanImage from "../assets/niban.png";
import hinaImage from "../assets/hina.jpg";
import aliceImage from "../assets/alice.jpg";
import goldshipImage from "../assets/goldship.jpg";

const images = [
  {
    url: hinaImage,
    title: "Tenki no Ko",
    subtitle: "Weathering With You",
    description:
      "Kisah tentang Hodaka Morishima yang bertemu dengan gadis bernama Hina Amano yang memiliki kemampuan mengendalikan cuaca. Sebuah mahakarya dari Makoto Shinkai.",
  },
  {
    url: aliceImage,
    title: "Alicization",
    subtitle: "Sword Art Online",
    description:
      "Petualangan Kirito dalam dunia virtual Project Alicization yang mengungkap misteri tentang Alice. Pertempuran antara kemauan dan sistem.",
  },
  {
    url: goldshipImage,
    title: "Pretty Derby",
    subtitle: "Uma Musume",
    description:
      "Perjuangan Gold Ship dan para Uma Musume lainnya dalam mengejar impian mereka di dunia pacuan kuda yang penuh warna dan semangat.",
  },
  {
    url: nibanImage,
    title: "AyserNii Anime",
    subtitle: "The Best Streaming Platform",
    description:
      "Nonton anime gratis di web AyserNii tanpa iklan yang mengganggu. Kualitas terbaik untuk pengalaman menonton yang luar biasa.",
  },
];

const HeaderCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % images.length);
      }, 6000);
      return () => clearInterval(timer);
    }
  }, [isHovered]);

  return (
    <div
      className="relative h-[650px] w-full overflow-hidden bg-black"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides */}
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-[1500ms] ease-out-expo ${
            index === currentSlide
              ? "opacity-100 scale-100"
              : "opacity-0 scale-110 pointer-events-none"
          }`}
        >
          {/* Main Background Image */}
          <img
            src={image.url}
            alt={image.title}
            className="w-full h-full object-cover object-top"
          />

          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent z-10" />

          {/* Content */}
          <div className="absolute inset-0 z-20 flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-2xl">
                <div
                  className={`mb-4 transition-all duration-1000 delay-300 ${
                    index === currentSlide
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                >
                  <span className="px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black tracking-[0.3em] uppercase rounded-full">
                    Featured Update
                  </span>
                </div>

                <h3
                  className={`text-blue-400 text-lg font-bold tracking-widest uppercase mb-2 transform transition-all duration-1000 delay-500 ${
                    index === currentSlide
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                >
                  {image.subtitle}
                </h3>

                <h2
                  className={`text-6xl sm:text-8xl font-black text-white mb-6 transform transition-all duration-1000 delay-700 tracking-tighter italic ${
                    index === currentSlide
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                >
                  {image.title}
                </h2>

                <p
                  className={`text-gray-300 text-lg max-w-xl leading-relaxed transform transition-all duration-1000 delay-900 ${
                    index === currentSlide
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                >
                  {image.description}
                </p>

                <div
                  className={`mt-10 flex items-center space-x-6 transform transition-all duration-1000 delay-[1100ms] ${
                    index === currentSlide
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                >
                  <button className="px-10 py-4 bg-white text-black font-black text-xs tracking-widest uppercase rounded-full hover:bg-blue-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-xl">
                    Stream Now
                  </button>
                  <button className="px-10 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 font-black text-xs tracking-widest uppercase rounded-full hover:bg-white/20 transition-all transform hover:scale-105 active:scale-95">
                    View Info
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Indicators */}
      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 z-30 flex items-center space-x-4">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className="group py-4 px-2"
          >
            <div
              className={`h-1 transition-all duration-500 rounded-full ${
                index === currentSlide
                  ? "w-16 bg-blue-500"
                  : "w-8 bg-white/20 group-hover:bg-white/40"
              }`}
            />
          </button>
        ))}
      </div>

      {/* Side Numbers */}
      <div className="absolute right-12 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center space-y-4">
        <span className="text-white/20 font-black text-6xl tracking-tighter">
          0{currentSlide + 1}
        </span>
        <div className="h-20 w-[1px] bg-white/10" />
        <span className="text-white/10 font-black text-2xl tracking-tighter">
          0{images.length}
        </span>
      </div>
    </div>
  );
};

export default HeaderCarousel;
