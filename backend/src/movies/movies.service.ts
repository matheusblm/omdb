import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { MovieDto } from './dto/movie.dto';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MoviesService {
  private favorites: MovieDto[] = [];
  private readonly favoritesFilePath = path.join(process.cwd(), 'data', 'favorites.json');

  private readonly baseUrl = `http://www.omdbapi.com/?apikey=${process.env.OMDB_API_KEY}`;

  constructor() {
    this.loadFavorites();
  }

  private loadFavorites(): void {
    try {
      const dataDir = path.dirname(this.favoritesFilePath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      if (fs.existsSync(this.favoritesFilePath)) {
        const fileContent = fs.readFileSync(this.favoritesFilePath, 'utf-8');
        this.favorites = JSON.parse(fileContent);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      this.favorites = [];
    }
  }

  private saveFavorites(): void {
    try {
      const dataDir = path.dirname(this.favoritesFilePath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      fs.writeFileSync(this.favoritesFilePath, JSON.stringify(this.favorites, null, 2));
    } catch (error) {
      console.error('Error saving favorites:', error);
      throw new HttpException('Failed to save favorites', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async searchMovies(title: string): Promise<any[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}&s=${encodeURIComponent(title)}&plot=full&page=2`,
      );
      return response.data.Search || [];
    } catch (error) {
      throw new Error(`Failed to get movie by title: ${error.message}`);
    }
  }

  async getMovieByTitle(title: string) {
    try {
      const response = await this.searchMovies(title);
      const formattedResponse = response.map((movie: any) => ({
        title: movie.Title,
        imdbID: movie.imdbID,
        year: parseInt(movie.Year),
        poster: movie.Poster,
      }));
      return {
        data: {
          movies: formattedResponse,
          count: formattedResponse.length,
        },
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  addToFavorites(movieToAdd: MovieDto) {
    const foundMovie = this.favorites.find((movie) => movie.imdbID === movieToAdd.imdbID);
    if (foundMovie) {
      throw new HttpException(
        'Movie already in favorites',
        HttpStatus.BAD_REQUEST,
      );
    }
    this.favorites.push(movieToAdd);
    this.saveFavorites();
    return {
      data: {
        message: 'Movie added to favorites',
      },
    };
  }

  removeFromFavorites(movieId: string) {
    const foundMovie = this.favorites.find((movie) => movie.imdbID === movieId);
    if (!foundMovie) {
      throw new HttpException(
        'Movie not found in favorites',
        HttpStatus.NOT_FOUND,
      );
    }
    this.favorites = this.favorites.filter((movie) => movie.imdbID !== movieId);
    this.saveFavorites();
    return {
      data: {
        message: 'Movie removed from favorites',
      },
    };
  }

  getFavorites() {
    if (this.favorites.length === 0) {
      throw new HttpException('No favorites found', HttpStatus.NOT_FOUND);
    }
    return {
      data: {
        favorites: Array.from(this.favorites),
        count: this.favorites.length,
      },
    };
  }
}
