import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { tmdbFetch } from "../../api/tmdb";

// Ambil daftar film yang sedang tayang dari TMDB
export const fetchNowPlaying = createAsyncThunk(
  "movie/fetchNowPlaying",
  async () => {
    const response = await tmdbFetch("/movie/now_playing?language=en-US&page=1");
    return response.results.map((m) => ({
      id: m.id,
      title: m.title,
      poster_url: m.poster_path,   // path relatif TMDB: "/abc.jpg"
      backdrop_url: m.backdrop_path,
      genres: m.genre_ids,         // array of genre ID: [28, 12, 878]
      release_date: m.release_date,
      popularity_score: m.popularity,
      synopsis: m.overview,
    }));
  }
);

// Ambil film upcoming dari TMDB
export const fetchUpcoming = createAsyncThunk(
  "movie/fetchUpcoming",
  async () => {
    const response = await tmdbFetch("/movie/upcoming?language=en-US&page=1");
    return response.results.map((m) => ({
      id: m.id,
      title: m.title,
      poster_url: m.poster_path,
      backdrop_url: m.backdrop_path,
      genres: m.genre_ids,
      release_date: m.release_date,
      synopsis: m.overview,
    }));
  }
);

// Ambil semua genre dari TMDB (untuk mapping ID → nama)
export const fetchGenreList = createAsyncThunk(
  "movie/fetchGenreList",
  async () => {
    const response = await tmdbFetch("/genre/movie/list?language=en-US");
    return response.genres; // [{id: 28, name: "Action"}, ...]
  }
);

// Ambil detail film dari TMDB
export const fetchMovieDetail = createAsyncThunk(
  "movie/fetchMovieDetail",
  async (id) => {
    const response = await tmdbFetch(`/movie/${id}?language=en-US&append_to_response=credits`);
    const director = response.credits?.crew?.find((p) => p.job === "Director");
    const cast = response.credits?.cast
      ?.slice(0, 5)
      .map((a) => a.name)
      .join(", ");
    return {
      id: response.id,
      title: response.title,
      synopsis: response.overview,
      duration: response.runtime,
      release_date: response.release_date,
      director: director?.name || "N/A",
      cast: cast || "N/A",
      poster_path: response.poster_path,
      backdrop_path: response.backdrop_path,
      genres: response.genres, // [{id, name}]
      popularity_score: response.popularity,
    };
  }
);

export const fetchMovieCredits = createAsyncThunk(
  "movie/fetchMovieCredits",
  async (id) => {
    return await tmdbFetch(`/movie/${id}/credits?language=en-US`);
  }
);

const movieSlice = createSlice({
  name: "movie",
  initialState: {
    nowPlaying: [],
    upcoming: [],
    genres: [],      // [{id, name}] dari TMDB genre list
    detail: null,
    credits: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNowPlaying.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNowPlaying.fulfilled, (state, action) => {
        state.loading = false;
        state.nowPlaying = action.payload;
      })
      .addCase(fetchNowPlaying.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(fetchUpcoming.fulfilled, (state, action) => {
        state.upcoming = action.payload;
      })

      .addCase(fetchGenreList.fulfilled, (state, action) => {
        state.genres = action.payload;
      })

      .addCase(fetchMovieDetail.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMovieDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.detail = action.payload;
      })
      .addCase(fetchMovieDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(fetchMovieCredits.fulfilled, (state, action) => {
        state.credits = action.payload;
      });
  },
});

export default movieSlice.reducer;