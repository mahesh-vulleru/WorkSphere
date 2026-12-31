export const maxBytes = 5 * 1024 * 1024;
export const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function validateFile(file: Pick<File, 'type' | 'size'>) {
  if (!acceptedTypes.includes(file.type)) throw new Error('Choose a JPG, PNG or WebP image.');
  if (!file.size || file.size > maxBytes) throw new Error('Choose a nonempty image up to 5 MB.');
}

export function validateDimensions(width: number, height: number) {
  if (![width, height].every(n => Number.isInteger(n) && n >= 64 && n <= 8192)
    || width * height > 25000000) {
    throw new Error('Use 64–8192 pixels per side and no more than 25 megapixels.');
  }
}

export async function validateSignature(file: Blob) {
  validateFile(file);
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (bytes: number[], start = 0) => bytes.every((byte, i) => header[start + i] === byte);
  const valid = file.type === 'image/jpeg' ? matches([255, 216, 255])
    : file.type === 'image/png' ? matches([137, 80, 78, 71, 13, 10, 26, 10])
    : matches([82, 73, 70, 70]) && matches([87, 69, 66, 80], 8);
  if (!valid) throw new Error('Image contents do not match the selected format.');
}

export async function decodeImage(file: File) {
  await validateSignature(file);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('Could not decode this image. Choose a different file.');
  });
  try {
    validateDimensions(bitmap.width, bitmap.height);
    return bitmap;
  } catch (error) {
    bitmap.close();
    throw error;
  }
}
