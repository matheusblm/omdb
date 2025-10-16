
"use client";

import MovieCard from "@/components/MovieCard";

import { Button } from "@/components/ui/button";
import { useAddToFavorites, useFavorites, useRemoveFromFavorites } from "@/hooks/useMovies";
import { Movie } from "@/types/movie";
import Link from "next/link";

const Favorites = () => {
  const { data: favorites, isLoading, error } = useFavorites();
  
  const addToFavorites = useAddToFavorites();
  const removeFromFavorites = useRemoveFromFavorites();
  
  const handleToggleFavorite = async (movie: Movie) => {
    const isFavorite = favorites?.data.favorites.some(fav => fav.imdbID === movie.imdbID) ?? false;
    if (isFavorite) {
      await removeFromFavorites.mutateAsync(movie.imdbID);
    } else {
      await addToFavorites.mutateAsync(movie);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <h1 className="text-4xl md:text-5xl text-white font-bold  bg-clip-text ">
              My Favorites
            </h1>
          </div>
          <p className="text-center text-muted-foreground">
            {favorites?.data.favorites.length} {favorites?.data.favorites.length === 1 ? "movie" : "movies"} saved
          </p>
        </div>

        {favorites?.data.favorites.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-2">No Favorites Yet</h2>
            <p className="text-muted-foreground mb-6">
              Start adding movies to your favorites from the search page
            </p>
            <Link href="/">
              <Button className="bg-gradient-primary">
                Search Movies
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {favorites?.data.favorites.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isFavorite={true}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;