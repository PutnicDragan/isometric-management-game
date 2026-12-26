import { describe, expect, it } from 'vitest';
import type { EntityId } from '../ecs/World';
import { createGameWorld } from './createGameWorld';
import { ComponentKeys } from './components';
import type {
  BuildingComponent,
  DayComponent,
  PopulationComponent,
  PositionComponent,
  SelectionComponent,
} from './components';
import type { GameWorld } from './events';
import { getBuildings, getSettlement } from './queries';
import type { BuildingType, Position, Resources } from './types';

function addBuilding(world: GameWorld, type: BuildingType, position: Position): EntityId {
  return world.createEntity({
    [ComponentKeys.building]: { type } satisfies BuildingComponent,
    [ComponentKeys.position]: { x: position.x, y: position.y } satisfies PositionComponent,
  });
}

function setResources(world: GameWorld, resources: Resources): void {
  world.addComponent(getSettlement(world), ComponentKeys.resources, resources);
}

describe('ECS game world', () => {
  it('creates a settlement and tile entities', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);

    expect(world.requireComponent<DayComponent>(settlement, ComponentKeys.day).value).toBe(1);
    expect(world.requireComponent<PopulationComponent>(settlement, ComponentKeys.population).value).toBe(4);
    expect(world.requireComponent<Resources>(settlement, ComponentKeys.resources)).toEqual({
      gold: 120,
      wood: 100,
      food: 80,
    });
    expect(world.query(ComponentKeys.tile)).toHaveLength(64);
    expect(getBuildings(world)).toHaveLength(0);
  });

  it('constructs a house entity and adds residents', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);

    world.emit('game:selectionRequested', { type: 'house' });
    world.emit('game:buildRequested', { type: 'house', position: { x: 2, y: 3 } });

    expect(world.requireComponent<Resources>(settlement, ComponentKeys.resources)).toEqual({
      gold: 100,
      wood: 70,
      food: 80,
    });
    expect(world.requireComponent<PopulationComponent>(settlement, ComponentKeys.population).value).toBe(6);
    expect(world.requireComponent<SelectionComponent>(settlement, ComponentKeys.selection).selected).toBeNull();

    const buildings = getBuildings(world);
    expect(buildings).toHaveLength(1);
    expect(world.requireComponent<BuildingComponent>(buildings[0], ComponentKeys.building).type).toBe('house');
    expect(world.requireComponent<PositionComponent>(buildings[0], ComponentKeys.position)).toEqual({ x: 2, y: 3 });
  });

  it('rejects occupied and out-of-bounds tiles', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);

    world.emit('game:buildRequested', { type: 'farm', position: { x: 1, y: 1 } });
    world.emit('game:buildRequested', { type: 'house', position: { x: 1, y: 1 } });
    expect(world.requireComponent<{ text: string }>(settlement, ComponentKeys.message).text).toBe(
      'That tile already has a building.',
    );

    world.emit('game:buildRequested', { type: 'house', position: { x: 8, y: 0 } });
    expect(world.requireComponent<{ text: string }>(settlement, ComponentKeys.message).text).toBe(
      'Buildings must be placed inside the map.',
    );
    expect(getBuildings(world)).toHaveLength(1);
  });

  it('rejects construction when resources are insufficient', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);
    setResources(world, { gold: 0, wood: 100, food: 80 });

    world.emit('game:buildRequested', { type: 'lumber', position: { x: 0, y: 0 } });

    expect(world.requireComponent<{ text: string }>(settlement, ComponentKeys.message).text).toBe(
      'Not enough resources for a Lumber camp.',
    );
    expect(getBuildings(world)).toHaveLength(0);
  });

  it('toggles building selection', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);

    world.emit('game:selectionRequested', { type: 'farm' });
    expect(world.requireComponent<SelectionComponent>(settlement, ComponentKeys.selection).selected).toBe('farm');

    world.emit('game:selectionRequested', { type: 'farm' });
    expect(world.requireComponent<SelectionComponent>(settlement, ComponentKeys.selection).selected).toBeNull();
  });

  it('produces resources and consumes food when advancing a day', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);
    addBuilding(world, 'lumber', { x: 0, y: 0 });
    addBuilding(world, 'farm', { x: 1, y: 1 });
    setResources(world, { gold: 10, wood: 20, food: 30 });

    world.emit('game:dayAdvanceRequested', undefined);

    expect(world.requireComponent<DayComponent>(settlement, ComponentKeys.day).value).toBe(2);
    expect(world.requireComponent<Resources>(settlement, ComponentKeys.resources)).toEqual({
      gold: 18,
      wood: 25,
      food: 32,
    });
    expect(world.requireComponent<PopulationComponent>(settlement, ComponentKeys.population).value).toBe(4);
  });

  it('loses a resident when the settlement runs out of food', () => {
    const world = createGameWorld();
    const settlement = getSettlement(world);
    setResources(world, { gold: 10, wood: 20, food: 2 });

    world.emit('game:dayAdvanceRequested', undefined);

    expect(world.requireComponent<Resources>(settlement, ComponentKeys.resources).food).toBe(0);
    expect(world.requireComponent<PopulationComponent>(settlement, ComponentKeys.population).value).toBe(3);
    expect(world.requireComponent<{ text: string }>(settlement, ComponentKeys.message).text).toContain(
      'food shortage',
    );
  });
});
