import Phaser from 'phaser';
import {
  advanceDay,
  BUILDING_DEFINITIONS,
  canAfford,
  createInitialState,
  isValidPosition,
  placeBuilding,
} from '../game/engine';
import { screenToTile, tilePolygon, tileToScreen, TILE_HEIGHT } from '../game/isometric';
import type { ScreenPoint } from '../game/isometric';
import { GRID_SIZE } from '../game/types';
import type { Building, BuildingType, GameState, Position } from '../game/types';

const MAP_ORIGIN = { x: 400, y: 110 };
const PANEL_X = 780;
const labelStyle = {
  color: '#f7f3ff',
  fontFamily: 'Arial, sans-serif',
  fontSize: '18px',
};

export class GameScene extends Phaser.Scene {
  private state: GameState = createInitialState();
  private selectedType: BuildingType | null = null;
  private hoverTile: Position | null = null;
  private mapGraphics!: Phaser.GameObjects.Graphics;
  private dayText!: Phaser.GameObjects.Text;
  private resourcesText!: Phaser.GameObjects.Text;
  private populationText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private buildButtons!: Record<BuildingType, Phaser.GameObjects.Text>;

  constructor() {
    super('GameScene');
  }

  create() {
    this.mapGraphics = this.add.graphics();
    this.add.text(PANEL_X, 36, 'ISO HAVEN', {
      ...labelStyle,
      color: '#ffd166',
      fontSize: '32px',
      fontStyle: 'bold',
    });
    this.dayText = this.add.text(PANEL_X, 88, '', labelStyle);
    this.resourcesText = this.add.text(PANEL_X, 122, '', {
      ...labelStyle,
      lineSpacing: 8,
    });
    this.populationText = this.add.text(PANEL_X, 210, '', labelStyle);
    this.messageText = this.add.text(48, 500, '', {
      ...labelStyle,
      fontSize: '20px',
      wordWrap: { width: 680 },
    });

    this.buildButtons = {
      house: this.addButton(PANEL_X, 270, () => this.selectBuilding('house')),
      lumber: this.addButton(PANEL_X, 320, () => this.selectBuilding('lumber')),
      farm: this.addButton(PANEL_X, 370, () => this.selectBuilding('farm')),
    };
    this.addButton(PANEL_X, 440, () => this.endDay()).setText('End day  [Space]');
    this.add.text(PANEL_X, 492, '1 / 2 / 3  Select building\nEsc  Cancel selection\nClick a tile to construct', {
      ...labelStyle,
      fontSize: '15px',
      color: '#b9b3cc',
      lineSpacing: 8,
    });
    this.add.text(48, 580, 'Grow your settlement. Balance wood, food, gold, and population.', {
      ...labelStyle,
      fontSize: '16px',
      color: '#b9b3cc',
    });

    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.keyboard?.on('keydown', this.handleKeyDown, this);

    this.updateUi();
    this.drawMap();
  }

  private addButton(x: number, y: number, callback: () => void): Phaser.GameObjects.Text {
    const button = this.add.text(x, y, '', {
      ...labelStyle,
      backgroundColor: '#292641',
      padding: { x: 10, y: 8 },
    });
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', callback);
    return button;
  }

  private selectBuilding(type: BuildingType) {
    this.selectedType = this.selectedType === type ? null : type;
    const definition = BUILDING_DEFINITIONS[type];
    this.state = {
      ...this.state,
      message: this.selectedType
        ? `${definition.name} selected. ${definition.description}`
        : 'Building selection cancelled.',
    };
    this.updateUi();
    this.drawMap();
  }

  private endDay() {
    this.state = advanceDay(this.state);
    this.updateUi();
    this.drawMap();
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === '1') this.selectBuilding('house');
    if (event.key === '2') this.selectBuilding('lumber');
    if (event.key === '3') this.selectBuilding('farm');
    if (event.key === 'Escape') {
      this.selectedType = null;
      this.state = { ...this.state, message: 'Building selection cancelled.' };
      this.updateUi();
      this.drawMap();
    }
    if (event.code === 'Space') {
      event.preventDefault();
      this.endDay();
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer) {
    if (pointer.x >= PANEL_X - 20 || pointer.y > 470) {
      this.hoverTile = null;
    } else {
      const tile = screenToTile(pointer, MAP_ORIGIN);
      this.hoverTile = isValidPosition(tile) ? tile : null;
    }
    this.drawMap();
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer) {
    if (pointer.button !== 0 || pointer.x >= PANEL_X - 20 || pointer.y > 470) return;

    if (!this.selectedType) {
      this.state = { ...this.state, message: 'Choose a building from the panel or press 1, 2, or 3.' };
      this.updateUi();
      return;
    }

    const tile = screenToTile(pointer, MAP_ORIGIN);
    const result = placeBuilding(this.state, this.selectedType, tile);
    if (result.ok) {
      this.state = result.state;
      this.selectedType = null;
    } else {
      this.state = { ...this.state, message: result.error };
    }
    this.updateUi();
    this.drawMap();
  }

  private updateUi() {
    this.dayText.setText(`Day ${this.state.day}`);
    this.resourcesText.setText(
      `Gold   ${this.state.resources.gold}\nWood   ${this.state.resources.wood}\nFood   ${this.state.resources.food}`,
    );
    this.populationText.setText(
      `Population ${this.state.population}  |  Buildings ${this.state.buildings.length}`,
    );
    this.messageText.setText(this.state.message);

    const keys: Record<BuildingType, string> = { house: '1', lumber: '2', farm: '3' };
    for (const type of Object.keys(this.buildButtons) as BuildingType[]) {
      const definition = BUILDING_DEFINITIONS[type];
      const selected = this.selectedType === type;
      const affordable = canAfford(this.state.resources, definition);
      const marker = selected ? '▶' : ' ';
      this.buildButtons[type]
        .setText(`${marker} [${keys[type]}] ${definition.name} — ${formatCost(definition.cost)}`)
        .setColor(selected ? '#ffd166' : affordable ? '#f7f3ff' : '#8f899f');
    }
  }

  private drawMap() {
    this.mapGraphics.clear();

    for (let sum = 0; sum <= (GRID_SIZE - 1) * 2; sum += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const y = sum - x;
        if (y < 0 || y >= GRID_SIZE) continue;

        const position = { x, y };
        const topLeft = tileToScreen(position, MAP_ORIGIN);
        const polygon = tilePolygon(topLeft);
        const hovered = this.hoverTile?.x === x && this.hoverTile.y === y;
        const baseColor = (x + y) % 2 === 0 ? 0x35505e : 0x3b5966;
        this.fillPolygon(polygon, hovered ? 0x62867a : baseColor);
        this.strokePolygon(polygon, 0x203944, 0.8);

        const building = this.state.buildings.find(
          (candidate) => candidate.x === x && candidate.y === y,
        );
        if (building) this.drawBuilding(building, topLeft);
      }
    }

    if (this.selectedType && this.hoverTile && isValidPosition(this.hoverTile)) {
      const polygon = tilePolygon(tileToScreen(this.hoverTile, MAP_ORIGIN));
      this.strokePolygon(polygon, 0xffd166, 1);
    }
  }

  private drawBuilding(building: Building, topLeft: ScreenPoint) {
    const x = topLeft.x;
    const y = topLeft.y + TILE_HEIGHT / 2;

    if (building.type === 'farm') {
      const field = [
        { x, y: y - 20 },
        { x: x + 28, y: y - 6 },
        { x, y: y + 8 },
        { x: x - 28, y: y - 6 },
      ];
      this.fillPolygon(field, 0x70a288);
      this.strokePolygon(field, 0x385f4b, 1);
      this.mapGraphics.lineStyle(2, 0xb7d69a, 1);
      for (const offset of [-10, 0, 10]) {
        this.mapGraphics.beginPath();
        this.mapGraphics.moveTo(x - 14 + offset / 2, y - 6 + offset / 2);
        this.mapGraphics.lineTo(x + 14 + offset / 2, y - 6 + offset / 2);
        this.mapGraphics.strokePath();
      }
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

    if (building.type === 'house') {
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
    } else {
      this.fillPolygon(left, 0x9a6748);
      this.fillPolygon(right, 0x754a38);
      this.fillPolygon(top, 0xc18a5a);
    }
  }

  private fillPolygon(points: ScreenPoint[], color: number, alpha = 1) {
    this.mapGraphics.fillStyle(color, alpha);
    this.tracePolygon(points);
    this.mapGraphics.fillPath();
  }

  private strokePolygon(points: ScreenPoint[], color: number, alpha = 1) {
    this.mapGraphics.lineStyle(1, color, alpha);
    this.tracePolygon(points);
    this.mapGraphics.strokePath();
  }

  private tracePolygon(points: ScreenPoint[]) {
    this.mapGraphics.beginPath();
    this.mapGraphics.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) {
      this.mapGraphics.lineTo(point.x, point.y);
    }
    this.mapGraphics.closePath();
  }
}

function formatCost(cost: Partial<Record<'gold' | 'wood' | 'food', number>>): string {
  const parts: string[] = [];
  if (cost.gold) parts.push(`${cost.gold} gold`);
  if (cost.wood) parts.push(`${cost.wood} wood`);
  if (cost.food) parts.push(`${cost.food} food`);
  return parts.join(', ');
}
