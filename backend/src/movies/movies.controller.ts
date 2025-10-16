import { Controller, Get } from '@nestjs/common';


@Controller('movies')
export class MoviesService {
  constructor(private readonly moviesService: MoviesService) {}
  @Get()
  getMovies() {
    return  this.moviesService.getMovies();
  }
}