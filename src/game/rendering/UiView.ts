import type Phaser from 'phaser';
import { BUILDING_DEFINITIONS, PANEL_X } from '../config';
import type { BuildingType, Resources } from '../types';

const labelStyle = {
  color: '#f7f3ff',
  fontFamily: 'Arial, sans-serif',
  fontSize: '18px',
};

export interface UiState {
  day: number;
  resources: Resources;
  population: number;
  buildingCount: number;
  message: string;
  selected: BuildingType | null;
  affordable: Record<BuildingType, boolean>;
}

interface UiCallbacks {
  onSelect(type: BuildingType): void;
  onEndDay(): void;
}

export class UiView {
  private readonly dayText: Phaser.GameObjects.Text;
  private readonly resourcesText: Phaser.GameObjects.Text;
  private readonly populationText: Phaser.GameObjects.Text;
  private readonly messageText: Phaser.GameObjects.Text;
  private readonly buildButtons: Record<BuildingType, Phaser.GameObjects.Text>;

  constructor(scene: Phaser.Scene, callbacks: UiCallbacks) {
    scene.add.text(PANEL_X, 36, 'ISO HAVEN', {
      ...labelStyle,
      color: '#ffd166',
      fontSize: '32px',
      fontStyle: 'bold',
    });
    this.dayText = scene.add.text(PANEL_X, 88, '', labelStyle);
    this.resourcesText = scene.add.text(PANEL_X, 122, '', { ...labelStyle, lineSpacing: 8 });
    this.populationText = scene.add.text(PANEL_X, 210, '', labelStyle);
    this.messageText = scene.add.text(48, 500, '', {
      ...labelStyle,
      fontSize: '20px',
      wordWrap: { width: 680 },
    });
    this.buildButtons = {
      house: this.addButton(scene, 270, () => callbacks.onSelect('house')),
      lumber: this.addButton(scene, 320, () => callbacks.onSelect('lumber')),
      farm: this.addButton(scene, 370, () => callbacks.onSelect('farm')),
    };
    this.addButton(scene, 440, callbacks.onEndDay).setText('End day  [Space]');
    scene.add.text(
      PANEL_X,
      492,
      '1 / 2 / 3  Select building\nEsc  Cancel selection\nClick a tile to construct',
      { ...labelStyle, fontSize: '15px', color: '#b9b3cc', lineSpacing: 8 },
    );
    scene.add.text(48, 580, 'Grow your settlement. Balance wood, food, gold, and population.', {
      ...labelStyle,
      fontSize: '16px',
      color: '#b9b3cc',
    });
  }

  update(state: UiState): void {
    this.dayText.setText(`Day ${state.day}`);
    this.resourcesText.setText(
      `Gold   ${state.resources.gold}\nWood   ${state.resources.wood}\nFood   ${state.resources.food}`,
    );
    this.populationText.setText(
      `Population ${state.population}  |  Buildings ${state.buildingCount}`,
    );
    this.messageText.setText(state.message);

    const keys: Record<BuildingType, string> = { house: '1', lumber: '2', farm: '3' };
    for (const type of Object.keys(this.buildButtons) as BuildingType[]) {
      const definition = BUILDING_DEFINITIONS[type];
      const selected = state.selected === type;
      const marker = selected ? '▶' : ' ';
      this.buildButtons[type]
        .setText(`${marker} [${keys[type]}] ${definition.name} — ${formatCost(definition.cost)}`)
        .setColor(selected ? '#ffd166' : state.affordable[type] ? '#f7f3ff' : '#8f899f');
    }
  }

  private addButton(
    scene: Phaser.Scene,
    y: number,
    callback: () => void,
  ): Phaser.GameObjects.Text {
    const button = scene.add.text(PANEL_X, y, '', {
      ...labelStyle,
      backgroundColor: '#292641',
      padding: { x: 10, y: 8 },
    });
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', callback);
    return button;
  }
}

function formatCost(cost: Partial<Resources>): string {
  const parts: string[] = [];
  if (cost.gold) parts.push(`${cost.gold} gold`);
  if (cost.wood) parts.push(`${cost.wood} wood`);
  if (cost.food) parts.push(`${cost.food} food`);
  return parts.join(', ');
}
