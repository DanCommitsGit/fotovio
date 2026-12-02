export type MediaKind = 'photo' | 'video';

export const photoExtensions = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'bmp',
  'avif',
  'heic',
  'heif',
  'tif',
  'tiff',
] as const;

export const videoExtensions = [
  'mp4',
  'm4v',
  'mov',
  'webm',
  'mkv',
  'avi',
] as const;

const trimmableVideoExtensions = ['mp4', 'm4v', 'mov'];

/** Lowercase extension without the dot, or '' when there is none. */
export function extensionOf(filePath: string): string {
  const fileName = filePath.split(/[\\/]/).pop() ?? '';
  const dotIndex = fileName.lastIndexOf('.');
  return dotIndex <= 0 ? '' : fileName.slice(dotIndex + 1).toLowerCase();
}

export function mediaKindForPath(filePath: string): MediaKind | null {
  const extension = extensionOf(filePath);
  if ((photoExtensions as readonly string[]).includes(extension)) {
    return 'photo';
  }
  if ((videoExtensions as readonly string[]).includes(extension)) {
    return 'video';
  }
  return null;
}

export function isHeic(filePath: string): boolean {
  const extension = extensionOf(filePath);
  return extension === 'heic' || extension === 'heif';
}

export function isTrimmableVideo(filePath: string): boolean {
  return trimmableVideoExtensions.includes(extensionOf(filePath));
}
