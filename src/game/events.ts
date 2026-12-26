import type { World } from '../ecs/World';
import type { BuildingType, Position } from './types';

export interface GameEvents {
  'game:selectionRequested': { type: BuildingType | null };
  'game:buildRequested': { type: BuildingType | null; position: Position };
  'game:dayAdvanceRequested': undefined;
  'game:changed': undefined;
}

export type GameWorld = World<GameEvents>;
