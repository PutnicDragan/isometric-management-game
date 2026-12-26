import Phaser from 'phaser';
import { createGameWorld } from '../game/createGameWorld';
import { InputSystem } from '../game/systems/InputSystem';
import { RenderSystem } from '../game/systems/RenderSystem';
import { UiSystem } from '../game/systems/UiSystem';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const world = createGameWorld();
    world.use(new InputSystem(this));
    world.use(new RenderSystem(this));
    world.use(new UiSystem(this));

    this.events.on('update', (_time: number, delta: number) => {
      world.update(delta);
    });
  }
}
