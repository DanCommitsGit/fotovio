import { useEffect, useRef, type ReactNode } from 'react';
import { rotatedSize, type RotateDegrees } from './editorMath';
import { useElementSize } from './useElementSize';

interface ImagePreviewProps {
  image: HTMLImageElement;
  rotateDegrees: RotateDegrees;
  flipHorizontal: boolean;
  flipVertical: boolean;
  filter: string;
  /** Receives the on-screen width of the drawn image, for overlays on top of it. */
  children?: (screenWidth: number) => ReactNode;
}

/** Draws the image rotated clockwise, then flipped, scaled to fit its container. */
export function ImagePreview({
  image,
  rotateDegrees,
  flipHorizontal,
  flipVertical,
  filter,
  children,
}: ImagePreviewProps) {
  const [containerRef, containerSize] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const displayed = rotatedSize(
    { width: image.naturalWidth, height: image.naturalHeight },
    rotateDegrees,
  );
  const scale =
    containerSize.width > 0
      ? Math.min(
          containerSize.width / displayed.width,
          containerSize.height / displayed.height,
        )
      : 0;
  const screenWidth = Math.floor(displayed.width * scale);
  const screenHeight = Math.floor(displayed.height * scale);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || screenWidth === 0) return;
    context.clearRect(0, 0, screenWidth, screenHeight);
    context.filter = filter;
    context.save();
    context.translate(screenWidth / 2, screenHeight / 2);
    context.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
    context.rotate((rotateDegrees * Math.PI) / 180);
    context.drawImage(
      image,
      (-image.naturalWidth * scale) / 2,
      (-image.naturalHeight * scale) / 2,
      image.naturalWidth * scale,
      image.naturalHeight * scale,
    );
    context.restore();
  }, [
    image,
    rotateDegrees,
    flipHorizontal,
    flipVertical,
    filter,
    scale,
    screenWidth,
    screenHeight,
  ]);

  return (
    <div ref={containerRef} className="relative min-h-0 flex-1">
      {screenWidth > 0 && (
        <div
          className="absolute"
          style={{
            width: screenWidth,
            height: screenHeight,
            left: (containerSize.width - screenWidth) / 2,
            top: (containerSize.height - screenHeight) / 2,
          }}
        >
          <canvas
            ref={canvasRef}
            width={screenWidth}
            height={screenHeight}
            className="block"
          />
          {children?.(screenWidth)}
        </div>
      )}
    </div>
  );
}
