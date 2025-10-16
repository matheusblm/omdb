import { Injectable } from '@nestjs/common';
import { MovieDto } from './dto/movie.dto';

@Injectable()
export class MoviesService {
  private movies: MovieDto[] = [];

  getMovies(): MovieDto[] {
    return this.movies;
  }
}