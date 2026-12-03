import { useState } from 'react';
import type { MediaItem } from '../../../shared/ipc-contract';
import { mediaUrl } from '../../../shared/media-url';
import { errorMessage } from '../../lib/format';
import { useActions, useSettings } from '../../state/AppContext';
import { setCurrentVideo } from './videoPlayback';

type PlaybackState = 'original' | 'preparing' | 'preview' | 'failed';

/** Plays the file itself, and falls back to a converted preview when the browser cannot play it. Render with `key={item.path}`. */
export function VideoPlayer({ item }: { item: MediaItem }) {
  const { autoplayVideos, muteVideos } = useSettings();
  const actions = useActions();
  const [playback, setPlayback] = useState<PlaybackState>('original');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function preparePreview() {
    setPlayback('preparing');
    try {
      setPreviewUrl(await window.fotovio.media.preparePreview(item.path));
      setPlayback('preview');
    } catch (error) {
      setPlayback('failed');
      actions.showError(errorMessage(error));
    }
  }

  function handleError() {
    if (playback === 'original') void preparePreview();
    else setPlayback('failed');
  }

  if (playback === 'preparing' || playback === 'failed') {
    return (
      <div className="absolute inset-0 grid place-items-center text-sm text-zinc-500">
        {playback === 'preparing'
          ? 'Preparing preview…'
          : 'Cannot play this video'}
      </div>
    );
  }

  return (
    <video
      src={
        playback === 'preview' && previewUrl
          ? previewUrl
          : mediaUrl('original', item.path)
      }
      ref={(video) => {
        setCurrentVideo(video);
        return () => setCurrentVideo(null);
      }}
      aria-label={item.name}
      controls
      autoPlay={autoplayVideos}
      muted={muteVideos}
      className="absolute inset-0 h-full w-full object-contain"
      onError={handleError}
    />
  );
}
