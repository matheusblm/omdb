import { Controller, Get, Post, Delete, Param, Query, Body, HttpException, HttpStatus } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { MovieDto } from './dto/movie.dto';

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get('search')
  async searchMovies(@Query('q') query: string) {
    if (!query) {
      return new HttpException('Query is required', HttpStatus.BAD_REQUEST) 
    }
    return await this.moviesService.getMovieByTitle(query);
  }

  @Post('favorites')
  addToFavorites(@Body() movieToAdd: MovieDto) {
    if (!movieToAdd) {
      return new HttpException('Movie is required', HttpStatus.BAD_REQUEST);
    }
    return this.moviesService.addToFavorites(movieToAdd);
  }

  @Delete('favorites/:imdbID')
  removeFromFavorites(@Param('imdbID') imdbID: string) {
    if (!imdbID) {
      return new HttpException('IMDB ID is required', HttpStatus.BAD_REQUEST);
    }
    return this.moviesService.removeFromFavorites(imdbID);
  }

  @Get('favorites/list')
  getFavorites() {
    return this.moviesService.getFavorites();
  }

}
