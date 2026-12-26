import { GRID_SIZE } from './config';
import type { BuildingDefinition, Position, Resources } from './types';

export function isValidPosition(position: Position): boolean {
  return (
    Number.isInteger(position.x) &&
    Number.isInteger(position.y) &&
    position.x >= 0 &&
    position.x < GRID_SIZE &&
    position.y >= 0 &&
    position.y < GRID_SIZE
  );
}

export function canAfford(resources: Resources, definition: BuildingDefinition): boolean {
  return Object.entries(definition.cost).every(([resource, amount]) => {
    return resources[resource as keyof Resources] >= (amount ?? 0);
  });
}
