import type { Position } from './types';

export const TILE_WIDTH = 72;
export const TILE_HEIGHT = 36;

export interface ScreenPoint {
  x: number;
  y: number;
}

export function tileToScreen(position: Position, origin: ScreenPoint): ScreenPoint {
  return {
    x: origin.x + (position.x - position.y) * (TILE_WIDTH / 2),
    y: origin.y + (position.x + position.y) * (TILE_HEIGHT / 2),
  };
}

export function screenToTile(point: ScreenPoint, origin: ScreenPoint): Position {
  const horizontal = (point.x - origin.x) / (TILE_WIDTH / 2);
  const vertical = (point.y - origin.y - TILE_HEIGHT / 2) / (TILE_HEIGHT / 2);

  return {
    x: Math.round((horizontal + vertical) / 2),
    y: Math.round((vertical - horizontal) / 2),
  };
}

export function tilePolygon(topLeft: ScreenPoint): ScreenPoint[] {
  return [
    { x: topLeft.x, y: topLeft.y },
    { x: topLeft.x + TILE_WIDTH / 2, y: topLeft.y + TILE_HEIGHT / 2 },
    { x: topLeft.x, y: topLeft.y + TILE_HEIGHT },
    { x: topLeft.x - TILE_WIDTH / 2, y: topLeft.y + TILE_HEIGHT / 2 },
  ];
}
