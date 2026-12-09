import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';
import { MoviesController } from './movies.controller.js';
import { MoviesService } from './movies.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { Movie, MovieSchema } from './schemas/movie.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Movie.name, schema: MovieSchema }]),
    AuthModule,
    CloudinaryModule
  ],
  controllers: [MoviesController],
  providers: [MoviesService]
})
export class MoviesModule {}
