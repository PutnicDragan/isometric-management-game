import type { EntityId } from '../ecs/World';
import { ComponentKeys } from './components';
import type { GameWorld } from './events';

export function getSettlement(world: GameWorld): EntityId {
  const [settlement] = world.query(ComponentKeys.settlement);
  if (settlement === undefined) {
    throw new Error('The game world has no settlement entity.');
  }
  return settlement;
}

export function getBuildings(world: GameWorld): EntityId[] {
  return world.query(ComponentKeys.building, ComponentKeys.position);
}
