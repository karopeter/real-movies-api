import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type MovieDocument = HydratedDocument<Movie>;

@Schema({ _id: false })
export class MovieImage {
  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  publicId: string;
}

export const MovieImageSchema = SchemaFactory.createForClass(MovieImage);

@Schema({  timestamps: true })
export class Movie {
    @Prop({ required: true, trim: true })
    title: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    genre: string;

    @Prop({ type: [MovieImageSchema], default: [] })
    images: MovieImage[];

    @Prop({ required: true })
    releaseYear: number;

    @Prop({ required: true, min: 0, max: 10 })
    rating: number;
}

export const MovieSchema = SchemaFactory.createForClass(Movie);