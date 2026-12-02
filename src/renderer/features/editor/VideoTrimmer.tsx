import { useEffect, useRef, useState } from 'react';
import type { EditResult, MediaItem } from '../../../shared/ipc-contract';
import { mediaUrl } from '../../../shared/media-url';
import { formatTime } from './editorMath';
import { secondaryButtonClass } from './editorStyles';
import { SaveBar } from './SaveBar';
import { TrimTimeline } from './TrimTimeline';

interface VideoTrimmerProps {
  item: MediaItem;
  onCancel: () => void;
  onSaved: (result: EditResult) => void;
  onSavingChange: (isSaving: boolean) => void;
}

const minimumTrimSeconds = 0.1;

export function VideoTrimmer({
  item,
  onCancel,
  onSaved,
  onSavingChange,
}: VideoTrimmerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState(mediaUrl('original', item.path));
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [startSeconds, setStartSeconds] = useState(0);
  const [endSeconds, setEndSeconds] = useState(0);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasTriedPreview = useRef(false);
  const isSaving = progress !== null;

  useEffect(
    () =>
      window.fotovio.editing.onTrimProgress((fraction) =>
        setProgress(fraction),
      ),
    [],
  );

  const fallBackToPreview = async () => {
    if (hasTriedPreview.current) {
      setError('The video could not be loaded.');
      return;
    }
    hasTriedPreview.current = true;
    try {
      setSource(await window.fotovio.media.preparePreview(item.path));
    } catch (previewError) {
      setError(
        previewError instanceof Error
          ? previewError.message
          : 'The video could not be loaded.',
      );
    }
  };

  const seek = (seconds: number) => {
    if (videoRef.current) videoRef.current.currentTime = seconds;
  };
  const now = () => videoRef.current?.currentTime ?? 0;
  const setStartHere = () => {
    const here = Math.min(now(), endSeconds - minimumTrimSeconds);
    setStartSeconds(Math.max(here, 0));
  };
  const setEndHere = () => {
    const here = Math.max(now(), startSeconds + minimumTrimSeconds);
    setEndSeconds(Math.min(here, duration));
  };

  const save = async () => {
    setProgress(0);
    onSavingChange(true);
    setError(null);
    try {
      onSaved(
        await window.fotovio.editing.trimVideo(item.path, {
          startSeconds,
          endSeconds,
        }),
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Saving failed.',
      );
      setProgress(null);
      onSavingChange(false);
    }
  };

  const isUntrimmed = startSeconds === 0 && endSeconds === duration;

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <video
          ref={videoRef}
          src={source}
          controls
          className="min-h-0 flex-1 bg-zinc-950 object-contain focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
          onLoadedMetadata={(event) => {
            const length = event.currentTarget.duration;
            setDuration(length);
            setStartSeconds(0);
            setEndSeconds(length);
          }}
          onTimeUpdate={(event) =>
            setCurrentTime(event.currentTarget.currentTime)
          }
          onError={() => void fallBackToPreview()}
        />
        {duration > 0 && (
          <>
            <TrimTimeline
              duration={duration}
              currentTime={currentTime}
              startSeconds={startSeconds}
              endSeconds={endSeconds}
              disabled={isSaving}
              onStartChange={setStartSeconds}
              onEndChange={setEndSeconds}
              onSeek={seek}
            />
            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-300 tabular-nums">
              <button
                type="button"
                className={secondaryButtonClass}
                disabled={isSaving}
                onClick={setStartHere}
              >
                Set start
              </button>
              <span>{formatTime(startSeconds)}</span>
              <button
                type="button"
                className={secondaryButtonClass}
                disabled={isSaving}
                onClick={setEndHere}
              >
                Set end
              </button>
              <span>{formatTime(endSeconds)}</span>
              <span className="text-zinc-500">
                {formatTime(endSeconds - startSeconds)} of{' '}
                {formatTime(duration)}
              </span>
            </div>
          </>
        )}
        {isSaving && (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((progress ?? 0) * 100)}
            className="h-2 overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className="h-full bg-sky-500"
              style={{ width: `${(progress ?? 0) * 100}%` }}
            />
          </div>
        )}
      </div>
      <SaveBar
        isSaving={isSaving}
        canSave={duration > 0 && !isUntrimmed && startSeconds < endSeconds}
        error={error}
        onCancel={onCancel}
        onSave={() => void save()}
      />
    </>
  );
}
