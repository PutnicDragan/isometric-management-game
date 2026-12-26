import type Phaser from 'phaser';
import type { System } from '../../ecs/World';
import { ComponentKeys } from '../components';
import type { HoverComponent, SelectionComponent } from '../components';
import { MAP_ORIGIN, PANEL_X } from '../config';
import type { GameEvents, GameWorld } from '../events';
import { screenToTile } from '../isometric';
import { emitChanged } from '../mutations';
import { getSettlement } from '../queries';
import { isValidPosition } from '../rules';
import type { Position } from '../types';

export class InputSystem implements System<GameEvents> {
  constructor(private readonly scene: Phaser.Scene) {}

  init(world: GameWorld): void {
    this.scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.handlePointerMove(world, pointer);
    });
    this.scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.handlePointerDown(world, pointer);
    });
    this.scene.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.handleKeyDown(world, event);
    });
  }

  private handlePointerMove(world: GameWorld, pointer: Phaser.Input.Pointer): void {
    const settlement = getSettlement(world);
    const hover = world.requireComponent<HoverComponent>(settlement, ComponentKeys.hover);
    const position = this.getTile(pointer);

    if (hover.position?.x === position?.x && hover.position?.y === position?.y) return;

    world.addComponent(settlement, ComponentKeys.hover, { position } satisfies HoverComponent);
    emitChanged(world);
  }

  private handlePointerDown(world: GameWorld, pointer: Phaser.Input.Pointer): void {
    if (pointer.button !== 0) return;

    const position = this.getTile(pointer);
    if (!position) return;

    const settlement = getSettlement(world);
    const selection = world.requireComponent<SelectionComponent>(
      settlement,
      ComponentKeys.selection,
    );
    world.emit('game:buildRequested', { type: selection.selected, position });
  }

  private handleKeyDown(world: GameWorld, event: KeyboardEvent): void {
    if (event.key === '1') world.emit('game:selectionRequested', { type: 'house' });
    if (event.key === '2') world.emit('game:selectionRequested', { type: 'lumber' });
    if (event.key === '3') world.emit('game:selectionRequested', { type: 'farm' });
    if (event.key === 'Escape') world.emit('game:selectionRequested', { type: null });
    if (event.code === 'Space') {
      event.preventDefault();
      world.emit('game:dayAdvanceRequested', undefined);
    }
  }

  private getTile(pointer: Phaser.Input.Pointer): Position | null {
    if (pointer.x >= PANEL_X - 20 || pointer.y > 470) return null;

    const tile = screenToTile(pointer, MAP_ORIGIN);
    return isValidPosition(tile) ? tile : null;
  }
}
