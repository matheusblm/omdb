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
          Response: 'True',
          Search: [
            {
              Title: 'Test Movie',
              imdbID: 'tt1234567',
              Year: '2023',
              Poster: 'http://example.com/poster.jpg',
            },
          ],
          totalResults: '154',
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);
      const result = await service.searchMovies('test');
      expect(result).toEqual({
        movies: mockResponse.data.Search,
        totalResults: '154'
      });
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('s=test'),
      );
    });

    it('should return empty array when no movies found', async () => {
      const mockResponse = {
        data: {
          Response: 'True',
          Search: undefined,
          totalResults: '0',
        },
      };
      mockedAxios.get.mockResolvedValueOnce(mockResponse);
      const result = await service.searchMovies('nonexistent');
      expect(result).toEqual({
        movies: [],
        totalResults: '0'
      });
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
      const mockSearchResponse = {
        movies: [
          {
            Title: 'Test Movie',
            imdbID: 'tt1234567',
            Year: '2023',
            Poster: 'http://example.com/poster.jpg',
          },
        ],
        totalResults: '154'
      };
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
              isFavorite: false,
            },
          ],
          count: 1,
          totalResults: '154',
        },
      });
    });

    it('should throw HttpException when searchMovies fails', async () => {
      const errorMessage = 'API Error';
      jest.spyOn(service, 'searchMovies').mockRejectedValueOnce(new Error(errorMessage));
      await expect(service.getMovieByTitle('test')).rejects.toThrow(HttpException);
    });

    it('should return correct favorite status when movie is in favorites', async () => {
      const mockSearchResponse = {
        movies: [
          {
            Title: 'Test Movie',
            imdbID: 'tt1234567',
            Year: '2023',
            Poster: 'http://example.com/poster.jpg',
          },
        ],
        totalResults: '154'
      };
      
      // Add movie to favorites first
      const mockMovie = {
        title: 'Test Movie',
        imdbID: 'tt1234567',
        year: 2023,
        poster: 'http://example.com/poster.jpg',
      };
      service.addToFavorites(mockMovie);
      
      jest.spyOn(service, 'searchMovies').mockResolvedValueOnce(mockSearchResponse);
      const result = await service.getMovieByTitle('test');
      expect(result.data.movies[0].isFavorite).toBe(true);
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
          totalResults: '1',
          currentPage: 1,
          totalPages: 1,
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

    it('should return paginated results when page is specified', () => {
      // Add multiple movies
      const movies = [
        { title: 'Movie 1', imdbID: 'tt1', year: 2023, poster: 'poster1.jpg' },
        { title: 'Movie 2', imdbID: 'tt2', year: 2023, poster: 'poster2.jpg' },
        { title: 'Movie 3', imdbID: 'tt3', year: 2023, poster: 'poster3.jpg' },
        { title: 'Movie 4', imdbID: 'tt4', year: 2023, poster: 'poster4.jpg' },
        { title: 'Movie 5', imdbID: 'tt5', year: 2023, poster: 'poster5.jpg' },
        { title: 'Movie 6', imdbID: 'tt6', year: 2023, poster: 'poster6.jpg' },
        { title: 'Movie 7', imdbID: 'tt7', year: 2023, poster: 'poster7.jpg' },
        { title: 'Movie 8', imdbID: 'tt8', year: 2023, poster: 'poster8.jpg' },
        { title: 'Movie 9', imdbID: 'tt9', year: 2023, poster: 'poster9.jpg' },
        { title: 'Movie 10', imdbID: 'tt10', year: 2023, poster: 'poster10.jpg' },
        { title: 'Movie 11', imdbID: 'tt11', year: 2023, poster: 'poster11.jpg' },
      ];
      
      movies.forEach(movie => service.addToFavorites(movie));
      
      const result = service.getFavorites(2, 5);
      expect(result.data.favorites).toHaveLength(5);
      expect(result.data.totalResults).toBe('11');
      expect(result.data.currentPage).toBe(2);
      expect(result.data.totalPages).toBe(3);
      expect(result.data.favorites[0].title).toBe('Movie 6');
    });
  });
});
