import { useEffect, useState } from 'react';
import type { MediaItem } from '../../../shared/ipc-contract';
import { mediaUrl } from '../../../shared/media-url';
import { isPhotoDecoded, whenPhotoDecoded } from './decodedPhotos';

const fillClasses = 'absolute inset-0 h-full w-full object-contain';

/** Shows the thumbnail until the full photo has decoded. Render with `key={item.path}`. */
export function LargePhoto({ item }: { item: MediaItem }) {
  const [decoded, setDecoded] = useState(() => isPhotoDecoded(item.path));

  useEffect(() => {
    if (decoded) return;
    let cancelled = false;
    void whenPhotoDecoded(item.path).then(() => {
      if (!cancelled) setDecoded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [decoded, item.path]);

  return (
    <img
      key={decoded ? 'full' : 'thumbnail'}
      src={mediaUrl(decoded ? 'original' : 'thumb', item.path)}
      alt={item.name}
      className={fillClasses}
    />
  );
}
