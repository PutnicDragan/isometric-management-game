import type { System } from '../../ecs/World';
import { ComponentKeys } from '../components';
import type {
  BuildingComponent,
  DayComponent,
  PopulationComponent,
  PositionComponent,
  SelectionComponent,
} from '../components';
import { BUILDING_DEFINITIONS } from '../config';
import type { GameEvents, GameWorld } from '../events';
import { emitChanged, setMessage } from '../mutations';
import { getBuildings, getSettlement } from '../queries';
import { canAfford, isValidPosition } from '../rules';
import type { Resources } from '../types';

export class ConstructionSystem implements System<GameEvents> {
  init(world: GameWorld): void {
    world.on('game:buildRequested', ({ type, position }) => {
      const settlement = getSettlement(world);
      const fail = (message: string) => {
        setMessage(world, message);
        emitChanged(world);
      };

      if (!type) {
        fail('Choose a building from the panel or press 1, 2, or 3.');
        return;
      }

      if (!isValidPosition(position)) {
        fail('Buildings must be placed inside the map.');
        return;
      }

      const occupied = getBuildings(world).some((entity) => {
        const existing = world.requireComponent<PositionComponent>(entity, ComponentKeys.position);
        return existing.x === position.x && existing.y === position.y;
      });
      if (occupied) {
        fail('That tile already has a building.');
        return;
      }

      const definition = BUILDING_DEFINITIONS[type];
      const resources = world.requireComponent<Resources>(settlement, ComponentKeys.resources);
      if (!canAfford(resources, definition)) {
        fail(`Not enough resources for a ${definition.name}.`);
        return;
      }

      const nextResources = { ...resources };
      for (const [resource, amount] of Object.entries(definition.cost)) {
        nextResources[resource as keyof Resources] -= amount ?? 0;
      }
      world.addComponent(settlement, ComponentKeys.resources, nextResources);

      if (type === 'house') {
        const population = world.requireComponent<PopulationComponent>(
          settlement,
          ComponentKeys.population,
        );
        world.addComponent(settlement, ComponentKeys.population, {
          value: population.value + 2,
        } satisfies PopulationComponent);
      }

      world.createEntity({
        [ComponentKeys.building]: { type } satisfies BuildingComponent,
        [ComponentKeys.position]: { x: position.x, y: position.y } satisfies PositionComponent,
      });
      world.addComponent(settlement, ComponentKeys.selection, {
        selected: null,
      } satisfies SelectionComponent);

      const day = world.requireComponent<DayComponent>(settlement, ComponentKeys.day);
      setMessage(world, `${definition.name} constructed on day ${day.value}.`);
      emitChanged(world);
    });
  }
}
