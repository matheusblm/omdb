import { Controller, Get, Post, Delete, Param, Query, Body } from '@nestjs/common';
import { MoviesService } from './movies.service';

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get('search')
  async searchMovies(@Query('q') query: string) {
    if (!query) {
      return { error: 'Query is required', statusCode: 400 };
    }
    return await this.moviesService.getMovieByTitle(query);
  }

  @Post('favorites')
  addToFavorites(@Body('imdbID') imdbID: string) {
    return this.moviesService.addToFavorites(imdbID);
  }

  @Delete('favorites/:imdbID')
  removeFromFavorites(@Param('imdbID') imdbID: string) {
    return this.moviesService.removeFromFavorites(imdbID);
  }

  @Get('favorites/list')
  getFavorites() {
    return this.moviesService.getFavorites();
  }

}