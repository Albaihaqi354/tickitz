import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { fetchNowPlaying, fetchGenreList } from '../redux/slices/movie.slice';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getImageUrl } from '../api/image';
import Header from "../components/Header";
import Footer from "../components/Footer";
import Background from "../assets/image1.svg";
import ArrowRightIcon from "../assets/arrow-right.svg";
import FooterTop from "../components/FooterTop";
import ButtonScrollToTop from "../components/ButtonScrolToTop";

function HomeView() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const { nowPlaying, genres: genreList, loading } = useSelector((state) => state.movie);
  
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  
  const [selectedGenres, setSelectedGenres] = useState(() => {
    const genreParam = searchParams.get('genre');
    return genreParam ? genreParam.split(',') : [];
  });

  useEffect(() => {
    dispatch(fetchNowPlaying());
    dispatch(fetchGenreList());
  }, [dispatch]);

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (selectedGenres.length > 0) params.genre = selectedGenres.join(',');
    if (page > 1) params.page = page.toString();
    
    setSearchParams(params, { replace: true });
  }, [search, selectedGenres, page, setSearchParams]);

  // Mapping genre ID → nama menggunakan daftar genre dari TMDB
  const getGenreNames = (genres) => {
    if (!genres) return [];
    // Format TMDB now_playing: genres = [28, 12, 878] (array of ID)
    if (Array.isArray(genres) && genres.length > 0 && typeof genres[0] === 'number') {
      return genres.map((id) => {
        const found = genreList.find((g) => g.id === id);
        return found ? found.name : null;
      }).filter(Boolean);
    }
    // Format TMDB detail: genres = [{id, name}]
    if (Array.isArray(genres) && genres.length > 0 && typeof genres[0] === 'object') {
      return genres.map((g) => g.name);
    }
    // Format lama backend: genres = "Action, Drama" (string)
    if (typeof genres === 'string') return genres.split(', ');
    return [];
  };

  const filteredMovies = useMemo(() => {
    return nowPlaying
      .filter((movie) => {
        if (selectedGenres.length === 0) return true;
        const movieGenreNames = getGenreNames(movie.genres);
        return selectedGenres.some((selected) =>
          movieGenreNames.some((name) => name.toLowerCase() === selected.toLowerCase())
        );
      })
      .filter((movie) =>
        movie.title.toLowerCase().includes(search.toLowerCase())
      );
  }, [selectedGenres, search, nowPlaying, genreList]);

  const ITEMS_PER_PAGE = 12;
  const TOTAL_PAGES = Math.ceil(filteredMovies.length / ITEMS_PER_PAGE) || 1;

  const currentMovies = useMemo(() => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredMovies.slice(startIndex, endIndex);
  }, [filteredMovies, page]);

  const handleGenreClick = (genreName) => {
    if (genreName === null) {
      setSelectedGenres([]);
    } else {
      setSelectedGenres(prev => {
        if (prev.includes(genreName)) {
          return prev.filter(g => g !== genreName);
        } else {
          return [...prev, genreName];
        }
      });
    }
    setPage(1);
  };

  const handleSearchChange = (e) => {
    const newSearch = e.target.value;
    setSearch(newSearch);
    setPage(1);
  };

  const handleMovieClick = (movieId) => {
    navigate(`/movies/${movieId}`);
  };

  const handlePageClick = (pageToGo) => {
    setPage(pageToGo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Gunakan genre yang benar-benar muncul di film yang sedang tayang
  const availableGenres = useMemo(() => {
    const usedIds = new Set();
    nowPlaying.forEach((movie) => {
      if (Array.isArray(movie.genres)) {
        movie.genres.forEach((g) => usedIds.add(typeof g === 'number' ? g : g.id));
      }
    });
    return genreList
      .filter((g) => usedIds.has(g.id))
      .map((g) => g.name)
      .sort();
  }, [nowPlaying, genreList]);

  if (loading && nowPlaying.length === 0) {
    return (
      <>
        <Header />
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-2xl text-[#1D4ED8]">Loading...</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main>
        <section className="relative">
          <img
            src={Background}
            alt="Background"
            className="w-full h-56 sm:h-64 md:h-80 lg:h-96 object-cover"
          />
          <div className="absolute inset-0 bg-black/65 flex items-center justify-start px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24">
            <div className="text-white w-full sm:w-4/5 md:w-3/4 lg:w-2/3 max-w-4xl">
              <h1 className="text-xs sm:text-sm md:text-base lg:text-lg font-semibold mb-2 sm:mb-3">
                LIST MOVIE OF THE WEEK
              </h1>
              <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl leading-tight">
                Experience the Magic of Cinema: Book Your Tickets Today
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 sm:mt-10 md:mt-12 lg:mt-15 px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row justify-center gap-5 lg:gap-8">
            <div className="flex flex-col w-full lg:w-auto">
              <label
                htmlFor="search-input"
                className="text-sm sm:text-base md:text-lg text-[#4E4B66] mb-2"
              >
                Cari Event
              </label>
              <input
                type="text"
                placeholder="New Born Expert"
                id="search-input"
                value={search}
                onChange={handleSearchChange}
                className="w-full lg:w-80 h-12 sm:h-14 md:h-15 text-sm sm:text-base md:text-lg p-3 pr-11 border-2 border-gray-300 rounded-md focus:border-blue-700 focus:ring-4 focus:ring-blue-300 outline-none"
              />
            </div>

            <div className="w-full lg:w-auto lg:flex-1 lg:max-w-3xl">
              <p className="text-sm sm:text-base md:text-lg text-[#4E4B66] mb-2">
                Filter
              </p>
              <div className="flex gap-2 sm:gap-3 md:gap-4 mt-3 sm:mt-4 md:mt-5 overflow-x-auto pb-2">
                <button
                  key="all"
                  onClick={() => handleGenreClick(null)}
                  className={`${
                    selectedGenres.length === 0
                      ? "bg-[#1D4ED8] text-white"
                      : "text-[#4E4B66]"
                  } text-sm sm:text-base md:text-lg p-2 px-3 sm:px-4 md:px-5 rounded-md hover:bg-[#1a45b8] hover:text-white transition whitespace-nowrap`}
                >
                  All
                </button>
                {availableGenres.map((name) => (
                  <button
                    key={name}
                    onClick={() => handleGenreClick(name)}
                    className={`${
                      selectedGenres.includes(name)
                        ? "bg-[#1D4ED8] text-white"
                        : "text-[#4E4B66]"
                    } text-sm sm:text-base md:text-lg p-2 px-3 sm:px-4 md:px-5 rounded-md hover:bg-[#1a45b8] hover:text-white transition whitespace-nowrap`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-8 sm:mt-10 gap-5 md:gap-6 lg:gap-7 mx-auto max-w-7xl">
            {currentMovies.length > 0 ? (
              currentMovies.map((movie) => (
                <div key={movie.id} className="w-full">
                  <div
                    className="relative group cursor-pointer"
                    onClick={() => handleMovieClick(movie.id)}
                  >
                    <img
                      src={getImageUrl(movie.poster_url, "/fallback.jpg")}
                      alt={movie.title}
                      className="w-full h-72 sm:h-80 md:h-96 rounded-xl object-cover"
                    />

                    <div className="absolute inset-0 bg-black/65 bg-opacity-70 rounded-xl flex flex-col justify-center items-center gap-3 sm:gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        className="text-white border-2 border-solid border-white px-10 sm:px-12 md:px-14 py-2 sm:py-2.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#1a45b8] hover:border-[#1a45b8] transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMovieClick(movie.id);
                        }}
                      >
                        Details
                      </button>

                      <button className="bg-[#1a45b8] text-white px-8 sm:px-10 md:px-12 py-2 sm:py-2.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-gray-100 hover:text-black transition">
                        Buy Ticket
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl font-semibold line-clamp-2">
                    {movie.title}
                  </p>

                  <div className="flex gap-2 sm:gap-2.5 mt-2 sm:mt-2.5 flex-wrap">
                    {getGenreNames(movie.genres).slice(0, 2).map((name) => (
                      <p
                        key={name}
                        className="bg-[#A0A3BD1A] text-[#A0A3BD] text-xs sm:text-sm md:text-base p-1 px-2 sm:px-3 rounded-full"
                      >
                        {name}
                      </p>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4 text-center py-10">
                <p className="text-xl sm:text-2xl text-[#4E4B66]">
                  Tidak ada film yang ditemukan
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-center gap-3 sm:gap-4 md:gap-5 mt-8 sm:mt-10 pb-10">
            {Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => handlePageClick(pageNum)}
                className={`${
                  page === pageNum
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F9FAFB] text-[#A0A3BD]'
                } w-8 h-8 sm:w-10 sm:h-10 rounded-full flex justify-center items-center cursor-pointer hover:bg-[#1a45b8] hover:text-white transition text-sm sm:text-base`}
              >
                {pageNum}
              </button>
            ))}
            {TOTAL_PAGES > 1 && (
              <button 
                onClick={() => handlePageClick(Math.min(page + 1, TOTAL_PAGES))}
                disabled={page === TOTAL_PAGES}
                className={`${
                  page === TOTAL_PAGES
                    ? 'bg-gray-300' 
                    : 'bg-[#1D4ED8] hover:bg-[#1a45b8]'
                } w-8 h-8 sm:w-10 cursor-pointer sm:h-10 rounded-full flex justify-center items-center transition`}
              >
                <img
                  src={ArrowRightIcon}
                  alt="Arrow Right"
                  className="w-4 sm:w-5 md:w-6"
                />
              </button>
            )}
          </div>
        </section>
      </main>
      
      <ButtonScrollToTop/>
      <FooterTop />
      <Footer />
    </>
  );
}

export default HomeView;