import type { System } from '../../ecs/World';
import { ComponentKeys } from '../components';
import type { BuildingComponent, DayComponent, PopulationComponent } from '../components';
import type { GameEvents, GameWorld } from '../events';
import { emitChanged, setMessage } from '../mutations';
import { getBuildings, getSettlement } from '../queries';
import type { Resources } from '../types';

export class ProductionSystem implements System<GameEvents> {
  init(world: GameWorld): void {
    world.on('game:dayAdvanceRequested', () => {
      const settlement = getSettlement(world);
      const resources = world.requireComponent<Resources>(settlement, ComponentKeys.resources);
      const population = world.requireComponent<PopulationComponent>(
        settlement,
        ComponentKeys.population,
      );
      const day = world.requireComponent<DayComponent>(settlement, ComponentKeys.day);
      const buildings = getBuildings(world).map((entity) => {
        return world.requireComponent<BuildingComponent>(entity, ComponentKeys.building);
      });
      const lumberCamps = buildings.filter((building) => building.type === 'lumber').length;
      const farms = buildings.filter((building) => building.type === 'farm').length;
      const taxIncome = population.value * 2;
      const producedWood = lumberCamps * 5;
      const producedFood = farms * 6;
      const foodBalance = resources.food + producedFood - population.value;
      const foodShortage = foodBalance < 0;
      const nextDay = day.value + 1;
      const foodChange = producedFood - population.value;

      world.addComponent(settlement, ComponentKeys.resources, {
        gold: resources.gold + taxIncome,
        wood: resources.wood + producedWood,
        food: Math.max(0, foodBalance),
      } satisfies Resources);
      world.addComponent(settlement, ComponentKeys.population, {
        value: foodShortage ? Math.max(1, population.value - 1) : population.value,
      } satisfies PopulationComponent);
      world.addComponent(settlement, ComponentKeys.day, { value: nextDay } satisfies DayComponent);
      setMessage(
        world,
        foodShortage
          ? `Day ${nextDay}: food shortage! A resident left the settlement.`
          : `Day ${nextDay}: +${taxIncome} gold, +${producedWood} wood, ${foodChange >= 0 ? '+' : ''}${foodChange} food.`,
      );
      emitChanged(world);
    });
  }
}
