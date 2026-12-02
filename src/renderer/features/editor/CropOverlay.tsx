import { useRef } from 'react';
import {
  moveRect,
  resizeRect,
  type HandleEdges,
  type Rect,
  type Size,
} from './editorMath';

interface CropOverlayProps {
  /** Crop in pixels of the displayed image. */
  crop: Rect;
  /** Size of the displayed image in its own pixels. */
  imageSize: Size;
  /** Width of the overlay on screen in CSS pixels. */
  screenWidth: number;
  /** Width-to-height ratio the crop is locked to, or null. */
  ratio: number | null;
  onChange: (crop: Rect) => void;
}

const handles: { name: string; edges: HandleEdges; className: string }[] = [
  {
    name: 'top left',
    edges: { left: true, top: true },
    className: '-top-1.5 -left-1.5 cursor-nwse-resize',
  },
  {
    name: 'top right',
    edges: { right: true, top: true },
    className: '-top-1.5 -right-1.5 cursor-nesw-resize',
  },
  {
    name: 'bottom left',
    edges: { left: true, bottom: true },
    className: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
  },
  {
    name: 'bottom right',
    edges: { right: true, bottom: true },
    className: '-right-1.5 -bottom-1.5 cursor-nwse-resize',
  },
  {
    name: 'top',
    edges: { top: true },
    className: '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
  },
  {
    name: 'bottom',
    edges: { bottom: true },
    className: '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
  },
  {
    name: 'left',
    edges: { left: true },
    className: 'top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize',
  },
  {
    name: 'right',
    edges: { right: true },
    className: 'top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize',
  },
];

type Drag = {
  edges: HandleEdges | 'move';
  startX: number;
  startY: number;
  startCrop: Rect;
};

export function CropOverlay({
  crop,
  imageSize,
  screenWidth,
  ratio,
  onChange,
}: CropOverlayProps) {
  const drag = useRef<Drag | null>(null);
  const scale = screenWidth / imageSize.width;

  const startDrag = (edges: Drag['edges']) => (event: React.PointerEvent) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      edges,
      startX: event.clientX,
      startY: event.clientY,
      startCrop: crop,
    };
  };
  const continueDrag = (event: React.PointerEvent) => {
    const active = drag.current;
    if (!active) return;
    const deltaX = (event.clientX - active.startX) / scale;
    const deltaY = (event.clientY - active.startY) / scale;
    onChange(
      active.edges === 'move'
        ? moveRect(active.startCrop, deltaX, deltaY, imageSize)
        : resizeRect(
            active.startCrop,
            active.edges,
            deltaX,
            deltaY,
            imageSize,
            ratio,
          ),
    );
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <div
      className="absolute cursor-move border border-sky-500 shadow-[0_0_0_9999px_rgb(9_9_11/0.6)]"
      style={{
        left: crop.left * scale,
        top: crop.top * scale,
        width: crop.width * scale,
        height: crop.height * scale,
      }}
      onPointerDown={startDrag('move')}
      onPointerMove={continueDrag}
      onPointerUp={endDrag}
    >
      {handles
        .filter(
          ({ edges }) =>
            ratio === null ||
            ((edges.top || edges.bottom) && (edges.left || edges.right)),
        )
        .map(({ name, edges, className }) => (
          <div
            key={name}
            role="presentation"
            aria-label={`Crop handle, ${name}`}
            className={`absolute size-3 rounded-sm border border-sky-500 bg-zinc-950 ${className}`}
            onPointerDown={startDrag(edges)}
            onPointerMove={continueDrag}
            onPointerUp={endDrag}
          />
        ))}
    </div>
  );
}
