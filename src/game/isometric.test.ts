import { describe, expect, it } from 'vitest';
import { screenToTile, TILE_HEIGHT, tileToScreen } from './isometric';

const origin = { x: 400, y: 110 };

describe('isometric coordinates', () => {
  it('converts grid positions to screen positions', () => {
    expect(tileToScreen({ x: 0, y: 0 }, origin)).toEqual(origin);
    expect(tileToScreen({ x: 2, y: 1 }, origin)).toEqual({ x: 436, y: 164 });
  });

  it('converts a tile center back to its grid position', () => {
    const topLeft = tileToScreen({ x: 2, y: 3 }, origin);
    const center = { x: topLeft.x, y: topLeft.y + TILE_HEIGHT / 2 };

    expect(screenToTile(center, origin)).toEqual({ x: 2, y: 3 });
  });
});
