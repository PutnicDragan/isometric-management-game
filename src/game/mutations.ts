import { ComponentKeys } from './components';
import type { MessageComponent } from './components';
import type { GameWorld } from './events';
import { getSettlement } from './queries';

export function setMessage(world: GameWorld, text: string): void {
  world.addComponent(getSettlement(world), ComponentKeys.message, { text } satisfies MessageComponent);
}

export function emitChanged(world: GameWorld): void {
  world.emit('game:changed', undefined);
}
