import type { ImageEdits } from '../../../shared/ipc-contract';

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export type RotateDegrees = ImageEdits['rotateDegrees'];

/** Which edges of a crop rectangle a drag handle moves. */
export interface HandleEdges {
  left?: boolean;
  right?: boolean;
  top?: boolean;
  bottom?: boolean;
}

export const minimumCropSize = 16;

/** Size of the image after the quarter turn. */
export function rotatedSize(size: Size, rotateDegrees: RotateDegrees): Size {
  return rotateDegrees === 90 || rotateDegrees === 270
    ? { width: size.height, height: size.width }
    : size;
}

export function rotateRight(rotateDegrees: RotateDegrees): RotateDegrees {
  return ((rotateDegrees + 90) % 360) as RotateDegrees;
}

export function rotateLeft(rotateDegrees: RotateDegrees): RotateDegrees {
  return ((rotateDegrees + 270) % 360) as RotateDegrees;
}

/**
 * Converts a crop drawn on the displayed image (rotated clockwise, then
 * flipped) into pixels of the upright original, which is what the main process
 * expects. `upright` is the size of the original before any edit.
 */
export function displayedCropToUpright(
  crop: Rect,
  upright: Size,
  rotateDegrees: RotateDegrees,
  flipHorizontal: boolean,
  flipVertical: boolean,
): Rect {
  const rotated = rotatedSize(upright, rotateDegrees);
  const unflipped: Rect = {
    ...crop,
    left: flipHorizontal ? rotated.width - crop.left - crop.width : crop.left,
    top: flipVertical ? rotated.height - crop.top - crop.height : crop.top,
  };
  const { left, top, width, height } = unflipped;
  const result = (() => {
    switch (rotateDegrees) {
      case 90:
        return {
          left: top,
          top: upright.height - left - width,
          width: height,
          height: width,
        };
      case 180:
        return {
          left: upright.width - left - width,
          top: upright.height - top - height,
          width,
          height,
        };
      case 270:
        return {
          left: upright.width - top - height,
          top: left,
          width: height,
          height: width,
        };
      default:
        return unflipped;
    }
  })();
  return {
    left: Math.round(result.left),
    top: Math.round(result.top),
    width: Math.round(result.width),
    height: Math.round(result.height),
  };
}

export function isUnchanged(edits: ImageEdits): boolean {
  return (
    edits.rotateDegrees === 0 &&
    !edits.flipHorizontal &&
    !edits.flipVertical &&
    edits.crop === null &&
    edits.brightness === 1 &&
    edits.contrast === 1 &&
    edits.saturation === 1
  );
}

/** CSS filter that approximates the colour adjustments for the live preview. */
export function previewFilter(edits: ImageEdits): string {
  return `brightness(${edits.brightness}) contrast(${edits.contrast}) saturate(${edits.saturation})`;
}

/** Largest centred rectangle of the given width-to-height ratio inside the bounds. */
export function centredCrop(bounds: Size, ratio: number): Rect {
  const width = Math.min(bounds.width, bounds.height * ratio);
  const height = width / ratio;
  return {
    left: (bounds.width - width) / 2,
    top: (bounds.height - height) / 2,
    width,
    height,
  };
}

export function moveRect(
  rect: Rect,
  deltaX: number,
  deltaY: number,
  bounds: Size,
): Rect {
  return {
    ...rect,
    left: Math.min(Math.max(rect.left + deltaX, 0), bounds.width - rect.width),
    top: Math.min(Math.max(rect.top + deltaY, 0), bounds.height - rect.height),
  };
}

/**
 * Drags the given edges by the pixel deltas, keeping the rectangle inside the
 * bounds and at least `minimumCropSize` wide and tall. With a ratio, only
 * corner handles change the shape and the opposite corner stays fixed.
 */
export function resizeRect(
  rect: Rect,
  edges: HandleEdges,
  deltaX: number,
  deltaY: number,
  bounds: Size,
  ratio: number | null,
): Rect {
  let left = rect.left;
  let top = rect.top;
  let right = rect.left + rect.width;
  let bottom = rect.top + rect.height;
  if (edges.left)
    left = Math.min(Math.max(left + deltaX, 0), right - minimumCropSize);
  if (edges.right)
    right = Math.max(
      Math.min(right + deltaX, bounds.width),
      left + minimumCropSize,
    );
  if (edges.top)
    top = Math.min(Math.max(top + deltaY, 0), bottom - minimumCropSize);
  if (edges.bottom)
    bottom = Math.max(
      Math.min(bottom + deltaY, bounds.height),
      top + minimumCropSize,
    );

  const isCorner = (edges.left || edges.right) && (edges.top || edges.bottom);
  if (ratio !== null && isCorner) {
    const anchorX = edges.left ? rect.left + rect.width : rect.left;
    const anchorY = edges.top ? rect.top + rect.height : rect.top;
    const room = {
      width: edges.left ? anchorX : bounds.width - anchorX,
      height: edges.top ? anchorY : bounds.height - anchorY,
    };
    const requestedWidth = Math.max(right - left, (bottom - top) * ratio);
    const width = Math.max(
      Math.min(requestedWidth, room.width, room.height * ratio),
      minimumCropSize,
    );
    const height = width / ratio;
    return {
      left: edges.left ? anchorX - width : anchorX,
      top: edges.top ? anchorY - height : anchorY,
      width,
      height,
    };
  }
  return { left, top, width: right - left, height: bottom - top };
}

/** `m:ss.s`, for example `1:05.3`. */
export function formatTime(seconds: number): string {
  const tenths = Math.floor(Math.max(seconds, 0) * 10);
  const minutes = Math.floor(tenths / 600);
  const rest = (tenths % 600) / 10;
  return `${String(minutes).padStart(2, '0')}:${rest.toFixed(1).padStart(4, '0')}`;
}
