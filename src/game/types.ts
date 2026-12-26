export const GRID_SIZE = 8;

export type ResourceKey = 'gold' | 'wood' | 'food';
export type Resources = Record<ResourceKey, number>;
export type BuildingType = 'house' | 'lumber' | 'farm';

export interface Position {
  x: number;
  y: number;
}

export interface Building extends Position {
  id: string;
  type: BuildingType;
}

export interface BuildingDefinition {
  name: string;
  cost: Partial<Resources>;
  description: string;
}

export interface GameState {
  day: number;
  resources: Resources;
  population: number;
  buildings: Building[];
  nextBuildingId: number;
  message: string;
}

export type BuildResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };
