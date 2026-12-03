import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Test 1: are the credentials valid?
try {
  console.log('PING:', await cloudinary.api.ping());
} catch (e) {
  console.log('PING FAILED:', e);
}

// Test 2: can we upload a tiny 1x1 image?
try {
  const r = await cloudinary.uploader.upload(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    { folder: 'movies-api' },
  );
  console.log('UPLOAD OK:', r.secure_url);
} catch (e) {
  console.log('UPLOAD FAILED:', e);
}