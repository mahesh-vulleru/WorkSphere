import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDimensions, validateFile, validateSignature } from './ClientImageValidator.ts';
import { cropBounds, defaults } from './clientImageCompression.ts';

test('accepts exactly 5 MB and rejects empty, oversized and unsupported files', () => {
  const file = { type: 'image/jpeg', size: 5 * 1024 * 1024 };
  validateFile(file);
  assert.throws(() => validateFile({ ...file, size: file.size + 1 }));
  assert.throws(() => validateFile({ ...file, size: 0 }));
  assert.throws(() => validateFile({ ...file, type: 'image/svg+xml' }));
});

test('checks JPG, PNG and WebP signatures independently of MIME labels', async () => {
  const headers = {
    'image/jpeg': [255, 216, 255],
    'image/png': [137, 80, 78, 71, 13, 10, 26, 10],
    'image/webp': [82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80],
  };
  for (const [type, header] of Object.entries(headers)) {
    await validateSignature(new Blob([Uint8Array.from(header)], { type }));
    await assert.rejects(validateSignature(new Blob(['invalid'], { type })));
  }
});

test('restricts both axes and total pixel count', () => {
  validateDimensions(64, 8192);
  validateDimensions(5000, 5000);
  for (const [w, h] of [[63, 512], [128, 8193], [5001, 5000], [NaN, 500]]) {
    assert.throws(() => validateDimensions(w, h));
  }
});

test('square crop centers on the short axis and can reach both edges at maximum zoom', () => {
  assert.deepEqual(cropBounds(800, 600, defaults), { left: 100, top: 0, side: 600 });
  assert.deepEqual(cropBounds(600, 800, { ...defaults, zoom: 4, x: 0, y: 100 }),
    { left: 0, top: 650, side: 150 });
});
