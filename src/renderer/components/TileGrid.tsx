import { useEffect, useRef, type ReactNode } from 'react';
import type { ThumbnailSize } from '../../shared/settings';
import { useActions, useSettings } from '../state/AppContext';

const minimumTileWidthPx: Record<ThumbnailSize, number> = {
  small: 120,
  medium: 180,
  large: 260,
};

/** A scrolling grid that reports its column count so the arrow keys can move by rows. */
export function TileGrid({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  const { thumbnailSize } = useSettings();
  const actions = useActions();
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const reportColumns = () => {
      const columnTracks = getComputedStyle(grid).gridTemplateColumns;
      actions.setColumns(Math.max(columnTracks.split(' ').length, 1));
    };
    reportColumns();
    const observer = new ResizeObserver(reportColumns);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [actions, thumbnailSize]);

  return (
    <div
      ref={gridRef}
      data-testid={testId}
      className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto p-3"
      style={{
        gridTemplateColumns: `repeat(auto-fill, minmax(${minimumTileWidthPx[thumbnailSize]}px, 1fr))`,
      }}
    >
      {children}
    </div>
  );
}
