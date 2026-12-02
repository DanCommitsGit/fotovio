import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it, vi } from 'vitest';
import type { ImageEdits } from '../../shared/ipc-contract';
import { applyImageEdits } from './imageEditor';
import { writeTwoColourJpeg } from './mediaFixtures';
import { moveFile } from './fileMover';
import { makeTempFolder } from './testFolders';

// No HEIC encoder is available, so decoding is replaced by a JPEG read.
vi.mock('./heic', () => ({
  openHeic: async (filePath: string) => sharp(filePath),
}));

const noEdits: ImageEdits = {
  rotateDegrees: 0,
  flipHorizontal: false,
  flipVertical: false,
  crop: null,
  brightness: 1,
  contrast: 1,
  saturation: 1,
};

async function backupInto(folder: string, filePath: string): Promise<string> {
  const backupPath = path.join(folder, `backup-${path.basename(filePath)}`);
  await fs.copyFile(filePath, backupPath);
  return backupPath;
}

async function pixelAt(filePath: string, x: number, y: number) {
  const { data, info } = await sharp(filePath)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const offset = (y * info.width + x) * info.channels;
  return [data[offset], data[offset + 1], data[offset + 2]];
}

describe('applyImageEdits', () => {
  it('crops in upright-original pixels, then rotates, and resets orientation', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'photo.jpg');
    // Stored 40x20 with orientation 6, so the upright image is 20x40.
    await writeTwoColourJpeg(photo, 40, 20, 6);

    const result = await applyImageEdits(
      photo,
      {
        ...noEdits,
        rotateDegrees: 90,
        crop: { left: 0, top: 0, width: 10, height: 30 },
      },
      (filePath) => backupInto(folder, filePath),
    );

    expect(result.newPath).toBe(photo);
    await fs.access(result.backupPath);
    const metadata = await sharp(photo).metadata();
    expect([metadata.width, metadata.height]).toEqual([30, 10]);
    expect(metadata.orientation ?? 1).toBe(1);
  });

  it('rotates clockwise and flips in the displayed frame', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'photo.jpg');
    await writeTwoColourJpeg(photo, 40, 20);
    await applyImageEdits(
      photo,
      { ...noEdits, rotateDegrees: 90 },
      (filePath) => backupInto(folder, filePath),
    );
    // The red left half becomes the top half.
    expect((await pixelAt(photo, 10, 5))[0]).toBeGreaterThan(200);
    expect((await pixelAt(photo, 10, 35))[2]).toBeGreaterThan(200);

    await applyImageEdits(
      photo,
      { ...noEdits, flipVertical: true },
      (filePath) => backupInto(folder, filePath),
    );
    expect((await pixelAt(photo, 10, 5))[2]).toBeGreaterThan(200);
  });

  it('clamps a crop that runs past the edge', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'photo.jpg');
    await writeTwoColourJpeg(photo, 40, 20);
    await applyImageEdits(
      photo,
      { ...noEdits, crop: { left: 30, top: 10, width: 100, height: 100 } },
      (filePath) => backupInto(folder, filePath),
    );
    const metadata = await sharp(photo).metadata();
    expect([metadata.width, metadata.height]).toEqual([10, 10]);
  });

  it('leaves the original untouched when the backup fails', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'photo.jpg');
    await writeTwoColourJpeg(photo, 40, 20);
    const before = await fs.readFile(photo);
    await expect(
      applyImageEdits(photo, noEdits, () => Promise.reject(new Error('no'))),
    ).rejects.toThrow('no');
    expect(await fs.readFile(photo)).toEqual(before);
  });

  it('reports an error and keeps a HEIC original that cannot be decoded', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'broken.heic');
    await fs.writeFile(photo, 'not a heic file');
    await expect(
      applyImageEdits(photo, noEdits, (filePath) =>
        backupInto(folder, filePath),
      ),
    ).rejects.toThrow();
    await fs.access(photo);
  });

  it('saves a HEIC photo as a jpg and moves the original into the trash', async () => {
    const folder = await makeTempFolder();
    const trash = path.join(folder, 'trash');
    const heicPath = path.join(folder, 'photo.heic');
    await writeTwoColourJpeg(heicPath, 40, 20);
    const modes: (string | undefined)[] = [];

    const result = await applyImageEdits(
      heicPath,
      { ...noEdits, rotateDegrees: 90 },
      async (filePath, mode) => {
        modes.push(mode);
        const target = path.join(trash, path.basename(filePath));
        return mode === 'move'
          ? moveFile(filePath, target)
          : (await fs.mkdir(trash),
            await fs.copyFile(filePath, target),
            target);
      },
    );

    expect(modes).toEqual(['move']);
    expect(result.newPath).toBe(path.join(folder, 'photo.jpg'));
    expect((await sharp(result.newPath).metadata()).width).toBe(20);
    expect(result.backupPath).toBe(path.join(trash, 'photo.heic'));
    await fs.access(result.backupPath);
    await expect(fs.access(heicPath)).rejects.toThrow();
    expect(await fs.readdir(trash)).toEqual(['photo.heic']);
  });
});
