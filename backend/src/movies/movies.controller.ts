import { Controller, Get, Post, Delete, Param, Query, Body, HttpException, HttpStatus } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { MovieDto } from './dto/movie.dto';

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get('search')
  async searchMovies(@Query('q') query: string, @Query('page') page?: string) {
    if (!query) {
      return new HttpException('Query is required', HttpStatus.BAD_REQUEST) 
    }
    const pageNumber = page ? parseInt(page, 10) : 1;
    return await this.moviesService.getMovieByTitle(query, pageNumber);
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
  getFavorites(@Query('page') page?: string) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    return this.moviesService.getFavorites(pageNumber);
  }

}
