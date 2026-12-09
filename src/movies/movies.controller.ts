import { 
   Body, Controller, Get, Post, Put, Delete, Query, HttpCode, 
   HttpStatus, ParseIntPipe, Param, ParseUUIDPipe, UseGuards,
   UseInterceptors, UploadedFiles
  } from '@nestjs/common';
import { MoviesService } from './movies.service.js';
import { CreateMovieDto } from './create-movie.dto.js';
import { ParseObjectIdPipe } from './pipes/parse-object-id.pipe.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../auth/role.enum.js';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MAX_IMAGES, imageUploadOptions } from './image-upload.config.js';
import { AuthGuard } from '../auth/auth.guard.js';
//import { MoviesGuard } from './movies.guard.js';
import { UpdateMovieDto } from './update-movie.dto.js';

@Controller('movies')
export class MoviesController {
    constructor(private movieService: MoviesService) {}

    // GET /movies?genre=Action&year=2008
    @Get()
    findAll(
      @Query('genre') genre?: string,
      @Query('year', new ParseIntPipe({ optional: true })) year?: number,
    ) {
      return this.movieService.findAll(genre, year);
    }

    // GET /movies/:id
    @Get(':id')
    findOne(@Param('id', ParseObjectIdPipe) id: string) {
      return this.movieService.findOne(id);
    }

    // POST /movies
    @Post()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @UseInterceptors(FilesInterceptor('images', MAX_IMAGES, imageUploadOptions))
    create(
      @Body() createMovieDto: CreateMovieDto,
     @UploadedFiles() files: Express.Multer.File[],
    ) {
        return this.movieService.create(createMovieDto, files);
    }

    // PUT /movies/:id
    @Put(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @UseInterceptors(FilesInterceptor('images', MAX_IMAGES, imageUploadOptions))
    update(
      @Param('id', ParseObjectIdPipe) id: string,
      @Body() UpdateMovieDto: UpdateMovieDto,
      @UploadedFiles() files: Express.Multer.File[],
    ) {
     return this.movieService.update(id, UpdateMovieDto, files);
    }

    // DELETE /movies/:id
    @Delete(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseObjectIdPipe) id: string) {
        return this.movieService.remove(id);
    }
}
