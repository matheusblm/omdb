import { Movie, SearchMoviesResponse, FavoritesResponse } from '@/types/movie';

const API_BASE_URL = 'http://localhost:3001/movies';

export const movieApi = {
  searchMovies: async (query: string): Promise<SearchMoviesResponse> => {
    const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);

    if (!response.ok) {
      throw new Error('Failed to search movies');
    }
    return response.json();
  },

  getFavorites: async (): Promise<FavoritesResponse> => {
    const response = await fetch(`${API_BASE_URL}/favorites/list`);
    if (!response.ok) {
      if (response.status === 404) {
        return { data: { favorites: [], count: 0 } };
      }
      throw new Error('Failed to get favorites');
    }
    return response.json();
  },

  addToFavorites: async (movie: Movie): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(movie),
    });
    if (!response.ok) {
      throw new Error('Failed to add movie to favorites');
    }
  },

  removeFromFavorites: async (imdbID: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/favorites/${imdbID}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to remove movie from favorites');
    }
  },
};
