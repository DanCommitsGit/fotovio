import { describe, expect, it } from 'vitest';
import {
  centredCrop,
  displayedCropToUpright,
  formatTime,
  moveRect,
  resizeRect,
  rotatedSize,
} from './editorMath';

const upright = { width: 200, height: 100 };

describe('displayedCropToUpright', () => {
  it('leaves an unrotated crop alone', () => {
    const crop = { left: 10, top: 20, width: 30, height: 40 };
    expect(displayedCropToUpright(crop, upright, 0, false, false)).toEqual(
      crop,
    );
  });

  it('maps the top-left of a clockwise quarter turn to the bottom-left of the original', () => {
    // Displayed image is 100 wide and 200 tall.
    const crop = { left: 0, top: 0, width: 30, height: 50 };
    expect(displayedCropToUpright(crop, upright, 90, false, false)).toEqual({
      left: 0,
      top: 70,
      width: 50,
      height: 30,
    });
  });

  it('maps a half turn to the opposite corner', () => {
    const crop = { left: 0, top: 0, width: 30, height: 40 };
    expect(displayedCropToUpright(crop, upright, 180, false, false)).toEqual({
      left: 170,
      top: 60,
      width: 30,
      height: 40,
    });
  });

  it('maps the top-left of a quarter turn the other way to the top-right of the original', () => {
    const crop = { left: 0, top: 0, width: 30, height: 50 };
    expect(displayedCropToUpright(crop, upright, 270, false, false)).toEqual({
      left: 150,
      top: 0,
      width: 50,
      height: 30,
    });
  });

  it('undoes flips before the rotation', () => {
    const crop = { left: 0, top: 0, width: 30, height: 40 };
    expect(displayedCropToUpright(crop, upright, 0, true, false)).toEqual({
      left: 170,
      top: 0,
      width: 30,
      height: 40,
    });
    expect(displayedCropToUpright(crop, upright, 0, false, true)).toEqual({
      left: 0,
      top: 60,
      width: 30,
      height: 40,
    });
  });
});

describe('crop geometry', () => {
  it('swaps the size for quarter turns', () => {
    expect(rotatedSize(upright, 90)).toEqual({ width: 100, height: 200 });
    expect(rotatedSize(upright, 180)).toEqual(upright);
  });

  it('centres the largest rectangle of a ratio', () => {
    expect(centredCrop(upright, 1)).toEqual({
      left: 50,
      top: 0,
      width: 100,
      height: 100,
    });
  });

  it('keeps a moved rectangle inside the bounds', () => {
    const rect = { left: 10, top: 10, width: 50, height: 50 };
    expect(moveRect(rect, 500, -500, upright)).toMatchObject({
      left: 150,
      top: 0,
    });
  });

  it('resizes from a corner while holding the ratio', () => {
    const rect = { left: 20, top: 20, width: 40, height: 40 };
    const resized = resizeRect(
      rect,
      { right: true, bottom: true },
      20,
      0,
      upright,
      1,
    );
    expect(resized).toEqual({ left: 20, top: 20, width: 60, height: 60 });
  });

  it('does not let an edge pass the bounds or shrink below the minimum', () => {
    const rect = { left: 20, top: 20, width: 40, height: 40 };
    expect(
      resizeRect(rect, { left: true }, -100, 0, upright, null),
    ).toMatchObject({ left: 0, width: 60 });
    expect(
      resizeRect(rect, { right: true }, -100, 0, upright, null).width,
    ).toBe(16);
  });
});

describe('formatTime', () => {
  it('shows minutes, seconds and tenths', () => {
    expect(formatTime(0)).toBe('00:00.0');
    expect(formatTime(65.37)).toBe('01:05.3');
  });
});
