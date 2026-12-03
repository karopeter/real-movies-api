import crypto from 'node:crypto';

const cloud = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const secret = process.env.CLOUDINARY_API_SECRET;

const timestamp = Math.floor(Date.now() / 1000);
const signature = crypto
  .createHash('sha1')
  .update(`timestamp=${timestamp}${secret}`)
  .digest('hex');

const form = new FormData();
form.append(
  'file',
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
);
form.append('api_key', apiKey);
form.append('timestamp', String(timestamp));
form.append('signature', signature);

const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
  method: 'POST',
  body: form,
});

console.log('STATUS:', res.status);
console.log('SERVER:', res.headers.get('server'));
console.log('BODY:', (await res.text()).slice(0, 600));