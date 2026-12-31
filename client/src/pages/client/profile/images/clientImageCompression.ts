export const defaults = { zoom: 1, turns: 0, x: 50, y: 50 };
export type Adjustments = typeof defaults;

export function cropBounds(width: number, height: number, settings: Adjustments) {
  const side = Math.min(width, height) / settings.zoom;
  return {
    side,
    left: (width - side) * settings.x / 100,
    top: (height - side) * settings.y / 100,
  };
}

export function drawCrop(canvas: HTMLCanvasElement, bitmap: ImageBitmap, settings: Adjustments) {
  const { side, left, top } = cropBounds(bitmap.width, bitmap.height, settings);
  const size = Math.min(768, Math.round(Math.min(bitmap.width, bitmap.height)));
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable.');
  context.imageSmoothingQuality = 'high';
  context.translate(size / 2, size / 2);
  context.rotate(settings.turns * Math.PI / 2);
  context.drawImage(bitmap, left, top, side, side, -size / 2, -size / 2, size, size);
}

export function compressImage(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.size) resolve(blob);
      else reject(new Error('Image compression failed.'));
    }, 'image/webp', 0.85);
  });
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`;
}
