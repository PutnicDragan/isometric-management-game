import type Phaser from 'phaser';
import type { TileComponent } from '../components';
import { MAP_ORIGIN } from '../config';
import { tilePolygon, tileToScreen, TILE_HEIGHT } from '../isometric';
import type { ScreenPoint } from '../isometric';
import type { BuildingType, Position } from '../types';

export class IsometricRenderer {
  constructor(private readonly graphics: Phaser.GameObjects.Graphics) {}

  clear(): void {
    this.graphics.clear();
  }

  drawTile(position: Position, variant: TileComponent['variant'], hovered: boolean): void {
    const polygon = tilePolygon(tileToScreen(position, MAP_ORIGIN));
    const baseColor = variant === 'light' ? 0x35505e : 0x3b5966;
    this.fillPolygon(polygon, hovered ? 0x62867a : baseColor);
    this.strokePolygon(polygon, 0x203944, 0.8);
  }

  drawSelection(position: Position): void {
    const polygon = tilePolygon(tileToScreen(position, MAP_ORIGIN));
    this.strokePolygon(polygon, 0xffd166, 1);
  }

  drawBuilding(type: BuildingType, position: Position): void {
    const topLeft = tileToScreen(position, MAP_ORIGIN);
    const x = topLeft.x;
    const y = topLeft.y + TILE_HEIGHT / 2;

    if (type === 'farm') {
      this.drawFarm(x, y);
      return;
    }

    const top = [
      { x, y: y - 30 },
      { x: x + 22, y: y - 19 },
      { x, y: y - 8 },
      { x: x - 22, y: y - 19 },
    ];
    const left = [
      { x: x - 22, y: y - 19 },
      { x, y: y - 8 },
      { x, y: y + 22 },
      { x: x - 22, y: y + 11 },
    ];
    const right = [
      { x, y: y - 8 },
      { x: x + 22, y: y - 19 },
      { x: x + 22, y: y + 11 },
      { x, y: y + 22 },
    ];

    if (type === 'house') {
      this.fillPolygon(left, 0xd99a5b);
      this.fillPolygon(right, 0xb9754b);
      this.fillPolygon(top, 0xf2c14e);
      this.fillPolygon(
        [
          { x: x - 25, y: y - 20 },
          { x, y: y - 42 },
          { x: x + 25, y: y - 20 },
          { x, y: y - 8 },
        ],
        0xc8554d,
      );
      return;
    }

    this.fillPolygon(left, 0x9a6748);
    this.fillPolygon(right, 0x754a38);
    this.fillPolygon(top, 0xc18a5a);
  }

  private drawFarm(x: number, y: number): void {
    const field = [
      { x, y: y - 20 },
      { x: x + 28, y: y - 6 },
      { x, y: y + 8 },
      { x: x - 28, y: y - 6 },
    ];
    this.fillPolygon(field, 0x70a288);
    this.strokePolygon(field, 0x385f4b, 1);
    this.graphics.lineStyle(2, 0xb7d69a, 1);

    for (const offset of [-10, 0, 10]) {
      this.graphics.beginPath();
      this.graphics.moveTo(x - 14 + offset / 2, y - 6 + offset / 2);
      this.graphics.lineTo(x + 14 + offset / 2, y - 6 + offset / 2);
      this.graphics.strokePath();
    }
  }

  private fillPolygon(points: ScreenPoint[], color: number, alpha = 1): void {
    this.graphics.fillStyle(color, alpha);
    this.tracePolygon(points);
    this.graphics.fillPath();
  }

  private strokePolygon(points: ScreenPoint[], color: number, alpha = 1): void {
    this.graphics.lineStyle(1, color, alpha);
    this.tracePolygon(points);
    this.graphics.strokePath();
  }

  private tracePolygon(points: ScreenPoint[]): void {
    this.graphics.beginPath();
    this.graphics.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) {
      this.graphics.lineTo(point.x, point.y);
    }
    this.graphics.closePath();
  }
}
