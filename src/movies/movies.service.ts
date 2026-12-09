import {  Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model } from "mongoose"
import { CreateMovieDto } from './create-movie.dto.js';
import { UpdateMovieDto } from './update-movie.dto.js';
import { Movie, MovieDocument, MovieImage } from './schemas/movie.schema.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { MIN_IMAGES } from './image-upload.config.js';


@Injectable()
export class MoviesService {
    constructor(
         @InjectModel(Movie.name) private movieModel: Model<Movie>,
        private cloudinaryService: CloudinaryService,
        ) {}

    async findAll(genre?: string, year?: number) {
        const filter: QueryFilter<Movie> = {};
        if (typeof genre === 'string' && genre) filter.genre = genre;
        if (year) filter.releaseYear = year;

        const movies = await this.movieModel
          .find(filter)
          .collation({ locale: 'en', strength: 2 })
          .select({ images: { $slice: 1 } }) // only fetch the first image 
          .lean()
          .exec();

          return movies.map(({ images, ...rest }) => ({
            ...rest,
            image: images?.[0]?.url ?? null,
          }));
    }

    async findOne(id: string) {
        const movie = await this.findMovieOrThrow(id);
        return this.toDetail(movie);
    }

    async create(createMovieDto: CreateMovieDto, files: Express.Multer.File[]) {
       this.assertEnoughImages(files);
       const images = await this.cloudinaryService.uploadMany(files);

       try {
         const movie = await this.movieModel.create({ ...createMovieDto, images });
         return this.toDetail(movie);
       } catch (error) {
         // DB save failed, so remove the uploaded images 
         await this.cloudinaryService.deleteMany(images.map((i) => i.publicId));
         throw error;
       }
    }

    async update(id: string, updateMovieDto: UpdateMovieDto, files?: Express.Multer.File[]) {
        const movie = await this.findMovieOrThrow(id);

        let newImages: MovieImage[] | undefined;
        let oldPublicIds: string[] = [];

        // Only touch images if new ones were sent
        if (files?.length) {
            this.assertEnoughImages(files);
            newImages = await this.cloudinaryService.uploadMany(files);
            oldPublicIds = movie.images.map((i) => i.publicId);
        }

        try {
            movie.set({ ...updateMovieDto, ...(newImages && { images: newImages }) });
            await movie.save();
        } catch (error) {
            if (newImages) {
                await this.cloudinaryService.deleteMany(newImages.map((i) => i.publicId));
            }
            throw error;
        }

        // Delete old images only after the new ones are safely saved
        if (oldPublicIds.length) {
            await this.cloudinaryService.deleteMany(oldPublicIds);
        }

        return this.toDetail(movie);
    }


     async remove(id: string): Promise<void> {
        const movie = await this.findMovieOrThrow(id);
        await movie.deleteOne();
        await this.cloudinaryService.deleteMany(movie.images.map((i) => i.publicId));
    }


    // ------------- helpers -------------
  private async findMovieOrThrow(id: string) {
    const movie = await this.movieModel.findById(id).exec();
    if (!movie) {
        throw new NotFoundException(`Movie with ID ${id} not found.`);
    }

    return movie;
  }

  private assertEnoughImages(files?: Express.Multer.File[]) {
   if (!files || files.length < MIN_IMAGES) {
     throw new BadRequestException(`At least ${MIN_IMAGES} images are required.`);
   }
  }

  private toDetail(movie: MovieDocument) {
    const { images, ...rest } = movie.toObject();
    return {
      ...rest,
      images: images.map((image) => image.url),
      totalImages: images.length,
    };
  }
 }

