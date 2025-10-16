import { Injectable } from '@nestjs/common';
import { MovieDto } from './dto/movie.dto';
import axios from 'axios';

@Injectable()
export class MoviesService {
  private favorites: Set<string> = new Set();
  
  private readonly baseUrl = `http://www.omdbapi.com/?apikey=${process.env.OMDB_API_KEY}`;


    async searchMovies(title: string): Promise<any[]> {
        try{
            const response = await axios.get(`${this.baseUrl}&s=${encodeURIComponent(title)}&plot=full`);
            return response.data.Search || [];
        }catch(error){
            console.error(error);
            throw new Error(`Failed to get movie by title: ${error.message}`);
        }
    }

  async getMovieByTitle(title: string): Promise<MovieDto[]> {
    const response = await this.searchMovies(title);
    return response.map((movie: any) => ({
      title: movie.Title,
      imdbID: movie.imdbID,
      year: parseInt(movie.Year),
      poster: movie.Poster
    }));
  }

  addToFavorites(imdbID: string) {
    this.favorites.add(imdbID);
    return { success: true, message: 'Movie added to favorites' };
  }

  removeFromFavorites(imdbID: string) {
    this.favorites.delete(imdbID);
    return { success: true, message: 'Movie removed from favorites' };
  }

  getFavorites() {
    return Array.from(this.favorites);
  }
}