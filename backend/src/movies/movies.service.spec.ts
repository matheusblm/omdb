import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { MovieDto } from './dto/movie.dto';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('MoviesService', () => {
  let service: MoviesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MoviesService],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
      
    (service as any).favorites = [];
    
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('searchMovies', () => {
    it('should return movies when API call is successful', async () => {
      const mockResponse = {
        data: {
          Search: [
            {
              Title: 'Test Movie',
              imdbID: 'tt1234567',
              Year: '2023',
              Poster: 'http://example.com/poster.jpg',
            },
          ],
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);
      const result = await service.searchMovies('test');
      expect(result).toEqual(mockResponse.data.Search);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('s=test'),
      );
    });

    it('should return empty array when no movies found', async () => {
      const mockResponse = {
        data: {
          Search: undefined,
        },
      };
      mockedAxios.get.mockResolvedValueOnce(mockResponse);
      const result = await service.searchMovies('nonexistent');
      expect(result).toEqual([]);
    });

    it('should throw error when API call fails', async () => {
      const errorMessage = 'Network error';
      mockedAxios.get.mockRejectedValueOnce(new Error(errorMessage));
      await expect(service.searchMovies('test')).rejects.toThrow(
        `Failed to get movie by title: ${errorMessage}`,
      );
    });
  });

  describe('getMovieByTitle', () => {
    it('should return formatted movies data', async () => {
      const mockSearchResponse = [
        {
          Title: 'Test Movie',
          imdbID: 'tt1234567',
          Year: '2023',
          Poster: 'http://example.com/poster.jpg',
        },
      ];
      jest.spyOn(service, 'searchMovies').mockResolvedValueOnce(mockSearchResponse);
      const result = await service.getMovieByTitle('test');
      expect(result).toEqual({
        data: {
          movies: [
            {
              title: 'Test Movie',
              imdbID: 'tt1234567',
              year: 2023,
              poster: 'http://example.com/poster.jpg',
            },
          ],
          count: 1,
        },
      });
    });

    it('should throw HttpException when searchMovies fails', async () => {
      const errorMessage = 'API Error';
      jest.spyOn(service, 'searchMovies').mockRejectedValueOnce(new Error(errorMessage));
      await expect(service.getMovieByTitle('test')).rejects.toThrow(HttpException);
    });
  });

  describe('addToFavorites', () => {
    const mockMovie: MovieDto = {
      title: 'Test Movie',
      imdbID: 'tt1234567',
      year: 2023,
      poster: 'http://example.com/poster.jpg',
    };

    it('should add movie to favorites successfully', () => {
      const result = service.addToFavorites(mockMovie);
      expect(result).toEqual({
        data: {
          message: 'Movie added to favorites',
        },
      });
      expect((service as any).favorites).toContain(mockMovie);
    });

    it('should throw HttpException when movie already exists in favorites', () => {
      service.addToFavorites(mockMovie);
      expect(() => service.addToFavorites(mockMovie)).toThrow(
        new HttpException('Movie already in favorites', HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('removeFromFavorites', () => {
    const mockMovie: MovieDto = {
      title: 'Test Movie',
      imdbID: 'tt1234567',
      year: 2023,
      poster: 'http://example.com/poster.jpg',
    };

    it('should remove movie from favorites successfully', () => {
      service.addToFavorites(mockMovie);
      expect((service as any).favorites).toHaveLength(1);
      const result = service.removeFromFavorites('tt1234567');
      expect(result).toEqual({
        data: {
          message: 'Movie removed from favorites',
        },
      });
      expect((service as any).favorites).toHaveLength(0);
    });

    it('should throw HttpException when movie not found in favorites', () => {
      expect(() => service.removeFromFavorites('tt9999999')).toThrow(
        new HttpException('Movie not found in favorites', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('getFavorites', () => {
    const mockMovie: MovieDto = {
      title: 'Test Movie',
      imdbID: 'tt1234567',
      year: 2023,
      poster: 'http://example.com/poster.jpg',
    };

    it('should return favorites list when favorites exist', () => {
      service.addToFavorites(mockMovie);
      const result = service.getFavorites();
      expect(result).toEqual({
        data: {
          favorites: [mockMovie],
          count: 1,
        },
      });
    });

    it('should throw HttpException when no favorites exist', () => {
      expect(() => service.getFavorites()).toThrow(
        new HttpException('No favorites found', HttpStatus.NOT_FOUND),
      );
    });

    it('should return a copy of favorites array', () => {
      service.addToFavorites(mockMovie);
      const result = service.getFavorites();
      result.data.favorites.push({
        title: 'Another Movie',
        imdbID: 'tt7654321',
        year: 2022,
        poster: 'http://example.com/poster2.jpg',
      });
      expect((service as any).favorites).toHaveLength(1);
    });
  });
});
