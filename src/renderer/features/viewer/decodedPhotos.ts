import { mediaUrl } from '../../../shared/media-url';

interface DecodedPhoto {
  /** Held so Chromium keeps the decoded pixels in memory. */
  image: HTMLImageElement;
  settled: Promise<void>;
  isSettled: boolean;
}

const photos = new Map<string, DecodedPhoto>();

function load(path: string): DecodedPhoto {
  const existing = photos.get(path);
  if (existing) return existing;
  const image = new Image();
  image.src = mediaUrl('original', path);
  const photo: DecodedPhoto = {
    image,
    isSettled: false,
    // A photo that fails to decode still counts as settled so the viewer shows its error state.
    settled: image.decode().then(
      () => undefined,
      () => undefined,
    ),
  };
  void photo.settled.then(() => {
    photo.isSettled = true;
  });
  photos.set(path, photo);
  return photo;
}

/** Loads and decodes each photo, and forgets every other photo. */
export function keepPhotosDecoded(paths: string[]): void {
  for (const path of photos.keys()) {
    if (!paths.includes(path)) photos.delete(path);
  }
  paths.forEach(load);
}

/** True when the photo has finished decoding, so it paints in one piece. */
export function isPhotoDecoded(path: string): boolean {
  return photos.get(path)?.isSettled ?? false;
}

/** Resolves once the photo has finished decoding. */
export function whenPhotoDecoded(path: string): Promise<void> {
  return load(path).settled;
}
