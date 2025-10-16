import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { movieApi } from '@/lib/api';

export const useSearchMovies = (query: string, page: number = 1, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['movies', 'search', query, page],
    queryFn: () => movieApi.searchMovies(query, page),
    enabled: enabled && query.length > 0,
  });
};

export const useFavorites = (page: number = 1) => {
  return useQuery({
    queryKey: ['movies', 'favorites', page],
    queryFn: () => movieApi.getFavorites(page),
  });
};

export const useAddToFavorites = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: movieApi.addToFavorites,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'favorites'] });
      queryClient.invalidateQueries({ queryKey: ['movies',  'search'] });
    },
  });
};

export const useRemoveFromFavorites = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: movieApi.removeFromFavorites,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'favorites'] });
      queryClient.invalidateQueries({ queryKey: ['movies',  'search'] });
    },
  });
};