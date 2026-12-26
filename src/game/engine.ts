import { GRID_SIZE } from './types';
import type {
  BuildingDefinition,
  BuildingType,
  BuildResult,
  GameState,
  Position,
  Resources,
} from './types';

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

export function createInitialState(): GameState {
  return {
    day: 1,
    resources: { gold: 120, wood: 100, food: 80 },
    population: 4,
    buildings: [],
    nextBuildingId: 1,
    message: 'Choose a building, then click a tile to construct it.',
  };
}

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

export function placeBuilding(
  state: GameState,
  type: BuildingType,
  position: Position,
): BuildResult {
  const definition = BUILDING_DEFINITIONS[type];

  if (!isValidPosition(position)) {
    return { ok: false, error: 'Buildings must be placed inside the map.' };
  }

  if (state.buildings.some((building) => building.x === position.x && building.y === position.y)) {
    return { ok: false, error: 'That tile already has a building.' };
  }

  if (!canAfford(state.resources, definition)) {
    return { ok: false, error: `Not enough resources for a ${definition.name}.` };
  }

  const resources = { ...state.resources };
  for (const [resource, amount] of Object.entries(definition.cost)) {
    resources[resource as keyof Resources] -= amount ?? 0;
  }

  const building = {
    id: `building-${state.nextBuildingId}`,
    type,
    x: position.x,
    y: position.y,
  };

  return {
    ok: true,
    state: {
      ...state,
      resources,
      population: state.population + (type === 'house' ? 2 : 0),
      buildings: [...state.buildings, building],
      nextBuildingId: state.nextBuildingId + 1,
      message: `${definition.name} constructed on day ${state.day}.`,
    },
  };
}

export function advanceDay(state: GameState): GameState {
  const lumberCamps = state.buildings.filter((building) => building.type === 'lumber').length;
  const farms = state.buildings.filter((building) => building.type === 'farm').length;
  const taxIncome = state.population * 2;
  const producedWood = lumberCamps * 5;
  const producedFood = farms * 6;
  const foodBalance = state.resources.food + producedFood - state.population;
  const foodShortage = foodBalance < 0;
  const nextDay = state.day + 1;
  const foodChange = producedFood - state.population;

  return {
    ...state,
    day: nextDay,
    resources: {
      gold: state.resources.gold + taxIncome,
      wood: state.resources.wood + producedWood,
      food: Math.max(0, foodBalance),
    },
    population: foodShortage ? Math.max(1, state.population - 1) : state.population,
    message: foodShortage
      ? `Day ${nextDay}: food shortage! A resident left the settlement.`
      : `Day ${nextDay}: +${taxIncome} gold, +${producedWood} wood, ${foodChange >= 0 ? '+' : ''}${foodChange} food.`,
  };
}
