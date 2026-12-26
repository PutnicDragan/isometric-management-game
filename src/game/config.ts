import type { BuildingDefinition, BuildingType, Resources } from './types';

export const GRID_SIZE = 8;
export const MAP_ORIGIN = { x: 400, y: 110 };
export const PANEL_X = 780;
export const INITIAL_POPULATION = 4;
export const INITIAL_MESSAGE = 'Choose a building, then click a tile to construct it.';
export const INITIAL_RESOURCES: Resources = { gold: 120, wood: 100, food: 80 };

export const BUILDING_DEFINITIONS: Record<BuildingType, BuildingDefinition> = {
  house: {
    name: 'House',
    cost: { wood: 30, gold: 20 },
    description: 'Adds 2 residents and increases daily tax income.',
  },
  lumber: {
    name: 'Lumber camp',
    cost: { wood: 20, gold: 30 },
    description: 'Produces 5 wood each day.',
  },
  farm: {
    name: 'Farm',
    cost: { wood: 25, gold: 20 },
    description: 'Produces 6 food each day.',
  },
};
