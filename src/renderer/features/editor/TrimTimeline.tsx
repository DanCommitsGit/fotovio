import { useRef } from 'react';
import { focusRing } from './editorStyles';

interface TrimTimelineProps {
  duration: number;
  currentTime: number;
  startSeconds: number;
  endSeconds: number;
  disabled: boolean;
  onStartChange: (seconds: number) => void;
  onEndChange: (seconds: number) => void;
  onSeek: (seconds: number) => void;
}

const minimumTrimSeconds = 0.1;

export function TrimTimeline({
  duration,
  currentTime,
  startSeconds,
  endSeconds,
  disabled,
  onStartChange,
  onEndChange,
  onSeek,
}: TrimTimelineProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const percent = (seconds: number) => `${(seconds / duration) * 100}%`;

  const secondsAt = (clientX: number) => {
    const bounds = trackRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width === 0) return 0;
    const fraction = (clientX - bounds.left) / bounds.width;
    return Math.min(Math.max(fraction, 0), 1) * duration;
  };
  const dragHandle =
    (change: (seconds: number) => void) => (event: React.PointerEvent) => {
      if (disabled || event.buttons !== 1) return;
      change(secondsAt(event.clientX));
    };
  const startHandleDrag = (event: React.PointerEvent) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const nudge =
    (change: (seconds: number) => void, current: number) =>
    (event: React.KeyboardEvent) => {
      const step = event.shiftKey ? 1 : 0.1;
      if (event.key === 'ArrowLeft') change(current - step);
      else if (event.key === 'ArrowRight') change(current + step);
      else return;
      event.preventDefault();
    };

  return (
    <div
      ref={trackRef}
      className="relative h-10 cursor-pointer rounded-md bg-zinc-800"
      onPointerDown={(event) => onSeek(secondsAt(event.clientX))}
    >
      <div
        className="absolute inset-y-0 bg-sky-500/30"
        style={{
          left: percent(startSeconds),
          width: percent(endSeconds - startSeconds),
        }}
      />
      <div
        className="absolute inset-y-0 w-px bg-zinc-100"
        style={{ left: percent(currentTime) }}
      />
      {(
        [
          ['Trim start', startSeconds, onStartChange, startSeconds],
          ['Trim end', endSeconds, onEndChange, endSeconds],
        ] as const
      ).map(([label, seconds, change, current]) => (
        <div
          key={label}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={seconds}
          className={`absolute inset-y-0 -ml-1 w-2 cursor-ew-resize rounded-sm bg-sky-500 ${focusRing}`}
          style={{ left: percent(seconds) }}
          onPointerDown={startHandleDrag}
          onPointerMove={dragHandle((value) =>
            change(
              label === 'Trim start'
                ? Math.min(value, endSeconds - minimumTrimSeconds)
                : Math.max(value, startSeconds + minimumTrimSeconds),
            ),
          )}
          onKeyDown={nudge(
            (value) =>
              change(
                label === 'Trim start'
                  ? Math.min(
                      Math.max(value, 0),
                      endSeconds - minimumTrimSeconds,
                    )
                  : Math.min(
                      Math.max(value, startSeconds + minimumTrimSeconds),
                      duration,
                    ),
              ),
            current,
          )}
        />
      ))}
    </div>
  );
}
