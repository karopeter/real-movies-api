import { BadRequestException } from "@nestjs/common";

export const MIN_IMAGES = 5;
export const MAX_IMAGES = 10;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const imageUploadOptions = {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per image
    fileFilter: (
     _req: unknown,
     file: Express.Multer.File,
     callback: (error: Error | null, acceptFile: boolean) => void,
    ) => {
      if (!ALLOWED_TYPES.includes(file.mimetype)) {
        return callback(
         new BadRequestException('Only JPEG, PNG, and WebP images are allowed'),
         false,
        );
      }
      callback(null, true);
    },
};