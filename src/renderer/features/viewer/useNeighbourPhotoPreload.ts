import { useEffect } from 'react';
import type { MediaItem } from '../../../shared/ipc-contract';
import { keepPhotosDecoded } from './decodedPhotos';

/**
 * Keeps the photo at `selectedIndex` and the photos on either side loaded and
 * decoded while the large view is open.
 */
export function useNeighbourPhotoPreload(
  items: MediaItem[],
  selectedIndex: number,
): void {
  const photoPaths = [selectedIndex - 1, selectedIndex, selectedIndex + 1]
    .map((index) => items[index])
    .filter((item) => item?.kind === 'photo')
    .map((item) => item.path);
  const photoPathsKey = photoPaths.join('\n');

  useEffect(() => {
    keepPhotosDecoded(photoPathsKey === '' ? [] : photoPathsKey.split('\n'));
  }, [photoPathsKey]);

  useEffect(() => () => keepPhotosDecoded([]), []);
}
