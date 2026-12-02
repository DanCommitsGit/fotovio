import sharp from 'sharp';
import { runFfmpeg } from './ffmpegBinary';

/** Writes a JPEG whose left half is red and right half is blue. */
export async function writeTwoColourJpeg(
  filePath: string,
  width: number,
  height: number,
  orientation?: number,
): Promise<void> {
  const image = sharp({
    create: { width, height, channels: 3, background: '#0000ff' },
  }).composite([
    {
      input: {
        create: {
          width: Math.floor(width / 2),
          height,
          channels: 3,
          background: '#ff0000',
        },
      },
      left: 0,
      top: 0,
    },
  ]);
  await (orientation ? image.withMetadata({ orientation }) : image)
    .jpeg({ quality: 95 })
    .toFile(filePath);
}

/** Writes a short test-pattern video with a sine tone. */
export async function writeTestVideo(
  filePath: string,
  seconds: number,
): Promise<void> {
  await runFfmpeg([
    '-f',
    'lavfi',
    '-i',
    `testsrc=duration=${seconds}:size=320x240:rate=25`,
    '-f',
    'lavfi',
    '-i',
    `sine=frequency=440:duration=${seconds}`,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-shortest',
    filePath,
  ]);
}
