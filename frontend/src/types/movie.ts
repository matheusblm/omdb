export interface Movie {
  title: string;
  imdbID: string;
  year: number;
  poster: string;
}

export interface SearchMoviesResponse {
  data: {
    movies: Movie[];
    count: number;
  };
}

export interface FavoritesResponse {
  data: {
    favorites: Movie[];
    count: number;
  };
}

export interface ApiResponse<T> {
  data: T;
}
