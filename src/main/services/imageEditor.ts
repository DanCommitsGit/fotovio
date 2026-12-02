import fs from 'node:fs/promises';
import path from 'node:path';
import sharp, { type Region } from 'sharp';
import type { EditResult, ImageEdits } from '../../shared/ipc-contract';
import { isHeic } from '../../shared/media-types';
import { moveFile } from './fileMover';
import { openHeic } from './heic';

/**
 * Crop rectangle clamped to the image, in pixels of the upright original.
 * Returns null when nothing is left to crop.
 */
function clampCrop(
  crop: NonNullable<ImageEdits['crop']>,
  width: number,
  height: number,
): Region | null {
  const left = Math.min(Math.max(Math.round(crop.left), 0), width - 1);
  const top = Math.min(Math.max(Math.round(crop.top), 0), height - 1);
  const cropWidth = Math.min(Math.round(crop.width), width - left);
  const cropHeight = Math.min(Math.round(crop.height), height - top);
  if (cropWidth < 1 || cropHeight < 1) return null;
  return { left, top, width: cropWidth, height: cropHeight };
}

/**
 * Order of operations: auto-orient and crop (coordinates are in the upright
 * original, before the user's rotation), then rotate, flip, and colour
 * adjustments. The crop runs in its own pass because sharp does not guarantee
 * the order of extract relative to rotate and flip within one pipeline.
 */
async function render(
  mediaPath: string,
  edits: ImageEdits,
  outputPath: string,
): Promise<void> {
  const source = isHeic(mediaPath)
    ? await openHeic(mediaPath)
    : sharp(mediaPath);
  const metadata = await source.metadata();
  const isSideways = (metadata.orientation ?? 1) >= 5;
  const width = (isSideways ? metadata.height : metadata.width) ?? 0;
  const height = (isSideways ? metadata.width : metadata.height) ?? 0;
  const upright = source.rotate();
  const region = edits.crop ? clampCrop(edits.crop, width, height) : null;
  const croppedBuffer = await (region ? upright.extract(region) : upright)
    .keepMetadata()
    .png({ compressionLevel: 1 })
    .toBuffer();

  let pipeline = sharp(croppedBuffer);
  if (edits.rotateDegrees !== 0)
    pipeline = pipeline.rotate(edits.rotateDegrees);
  if (edits.flipVertical) pipeline = pipeline.flip();
  if (edits.flipHorizontal) pipeline = pipeline.flop();
  if (edits.brightness !== 1 || edits.saturation !== 1) {
    pipeline = pipeline.modulate({
      brightness: edits.brightness,
      saturation: edits.saturation,
    });
  }
  if (edits.contrast !== 1) {
    pipeline = pipeline.linear(edits.contrast, 128 * (1 - edits.contrast));
  }
  pipeline = pipeline.withMetadata({ orientation: 1 });

  const extension = path.extname(outputPath).toLowerCase();
  if (extension === '.jpg' || extension === '.jpeg') {
    pipeline = pipeline.jpeg({ quality: 92 });
  }
  await pipeline.toFile(outputPath);
}

/**
 * Writes the edited photo over the original after `backup` has copied the
 * original into the app trash. `backup` returns the backup's path. A HEIC
 * photo is saved as a `.jpg` beside it, and `backup` then moves the HEIC
 * original into the trash instead of copying it.
 */
export async function applyImageEdits(
  mediaPath: string,
  edits: ImageEdits,
  backup: (filePath: string, mode?: 'copy' | 'move') => Promise<string>,
): Promise<EditResult> {
  const { dir, name, ext } = path.parse(mediaPath);
  const isHeicInput = isHeic(mediaPath);
  const temporaryPath = path.join(
    dir,
    `${name}.fotovio-edit${isHeicInput ? '.jpg' : ext}`,
  );
  try {
    if (isHeicInput) {
      await render(mediaPath, edits, temporaryPath);
      const newPath = await moveFile(
        temporaryPath,
        path.join(dir, `${name}.jpg`),
      );
      return { newPath, backupPath: await backup(mediaPath, 'move') };
    }
    const backupPath = await backup(mediaPath, 'copy');
    await render(mediaPath, edits, temporaryPath);
    await fs.rename(temporaryPath, mediaPath);
    return { newPath: mediaPath, backupPath };
  } catch (error) {
    await fs.rm(temporaryPath, { force: true });
    throw error;
  }
}
