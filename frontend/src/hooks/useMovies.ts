import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { movieApi } from '@/lib/api';

export const useSearchMovies = (query: string, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['movies', 'search', query],
    queryFn: () => movieApi.searchMovies(query),
    enabled: enabled && query.length > 0,
  });
};

export const useFavorites = () => {
  return useQuery({
    queryKey: ['movies', 'favorites'],
    queryFn: movieApi.getFavorites,
  });
};

export const useAddToFavorites = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: movieApi.addToFavorites,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'favorites'] });
    },
  });
};

export const useRemoveFromFavorites = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: movieApi.removeFromFavorites,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'favorites'] });
    },
  });
};

export const useFavoriteStatus = (imdbID: string) => {
  const { data: favorites } = useFavorites();
  return favorites?.data.favorites.some(movie => movie.imdbID === imdbID) ?? false;
};
