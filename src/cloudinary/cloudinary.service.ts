import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

export interface UploadedImage {
  url: string;
  publicId: string;
}

@Injectable()
export class CloudinaryService {
  constructor(config: ConfigService) {
    cloudinary.config({
      cloud_name: config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
    });
  }

  private uploadOne(file: Express.Multer.File): Promise<UploadedImage> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'movies-api', resource_type: 'image' },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error('Upload failed'));
          resolve({ url: result.secure_url, publicId: result.public_id });
        },
      );
      stream.end(file.buffer);
    });
  }

  async uploadMany(files: Express.Multer.File[]): Promise<UploadedImage[]> {
    const results = await Promise.allSettled(files.map((file) => this.uploadOne(file)));

    const uploaded = results
      .filter((r): r is PromiseFulfilledResult<UploadedImage> => r.status === 'fulfilled')
      .map((r) => r.value);

      results
        .filter((r): r is PromiseRejectedResult => r.status === 'rejected')
        .forEach((r) => console.error('Cloudinary upload error:', r.reason));

    // If any upload failed, remove the ones that succeeded so nothing is orphaned
    if (uploaded.length !== files.length) {
      await this.deleteMany(uploaded.map((image) => image.publicId));
      throw new InternalServerErrorException('Image upload failed. Please try again.');
    }

    return uploaded;
  }

  async deleteMany(publicIds: string[]): Promise<void> {
    await Promise.allSettled(publicIds.map((id) => cloudinary.uploader.destroy(id)));
  }
}