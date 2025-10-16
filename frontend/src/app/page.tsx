'use client';

import { useState } from 'react';
import { useSearchMovies, useAddToFavorites, useRemoveFromFavorites, useFavorites } from '@/hooks/useMovies';
import { Movie } from '@/types/movie';
import SearchBar from '@/components/searchBar';
import MovieCard from '@/components/MovieCard';
import Pagination from '@/components/pagination';


export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const { data: searchResults, isLoading, error } = useSearchMovies(searchQuery, searchEnabled);
  const { data: favorites } = useFavorites();
  const addToFavorites = useAddToFavorites();
  const removeFromFavorites = useRemoveFromFavorites();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSearchEnabled(true);
  };

  const handleToggleFavorite = async (movie: Movie) => {
    const isFavorite = favorites?.data.favorites.some(fav => fav.imdbID === movie.imdbID) ?? false;
      
    try {
      if (isFavorite) {
        await removeFromFavorites.mutateAsync(movie.imdbID);
      } else {
        console.log('adding to favorites', movie);
        await addToFavorites.mutateAsync(movie);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handlePageChange = (page: number) => {
    if (searchQuery) {
      console.log('page change', page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } 
  };


  return (
    <div className="min-h-screen bg-gradient-hero">
    <div className="container mx-auto px-4 py-8">
      <div className="mb-12">
        <div className="flex items-center justify-center gap-3 mb-6">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text">
            Movie Finder
          </h1>
        </div>
        <SearchBar onSearch={handleSearch} />
      </div>

      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary border-r-transparent" />
          <p className="mt-4 text-muted-foreground">Searching for movies...</p>
        </div>
      )}

      {!isLoading && searchResults?.data.movies.length === 0 && !searchQuery && (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">Start Your Search</h2>
          <p className="text-muted-foreground">
            Search for your favorite movies and add them to your favorites
          </p>
        </div>
      )}

      {!isLoading && searchResults?.data.movies.length === 0 && searchQuery && (
        <div className="text-center py-12">
          <p className="text-xl text-muted-foreground">
            No movies found for "{searchQuery}"
          </p>
        </div>
      )}

      {!isLoading && searchResults?.data.movies.length && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {searchResults?.data.movies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isFavorite={favorites?.data.favorites.some(fav => fav.imdbID === movie.imdbID) ?? false}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  </div>
);
}
