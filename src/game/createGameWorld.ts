import { World } from '../ecs/World';
import { ComponentKeys } from './components';
import type {
  DayComponent,
  HoverComponent,
  MessageComponent,
  PopulationComponent,
  SelectionComponent,
  SettlementComponent,
  TileComponent,
  PositionComponent,
} from './components';
import { GRID_SIZE, INITIAL_MESSAGE, INITIAL_POPULATION, INITIAL_RESOURCES } from './config';
import type { GameEvents, GameWorld } from './events';
import { ConstructionSystem } from './systems/ConstructionSystem';
import { ProductionSystem } from './systems/ProductionSystem';
import { SelectionSystem } from './systems/SelectionSystem';
import type { Resources } from './types';

export function createGameWorld(): GameWorld {
  const world = new World<GameEvents>();

  world.use(new SelectionSystem());
  world.use(new ConstructionSystem());
  world.use(new ProductionSystem());

  world.createEntity({
    [ComponentKeys.settlement]: { name: 'Iso Haven' } satisfies SettlementComponent,
    [ComponentKeys.resources]: { ...INITIAL_RESOURCES } satisfies Resources,
    [ComponentKeys.population]: { value: INITIAL_POPULATION } satisfies PopulationComponent,
    [ComponentKeys.day]: { value: 1 } satisfies DayComponent,
    [ComponentKeys.selection]: { selected: null } satisfies SelectionComponent,
    [ComponentKeys.message]: { text: INITIAL_MESSAGE } satisfies MessageComponent,
    [ComponentKeys.hover]: { position: null } satisfies HoverComponent,
  });

  for (let x = 0; x < GRID_SIZE; x += 1) {
    for (let y = 0; y < GRID_SIZE; y += 1) {
      world.createEntity({
        [ComponentKeys.tile]: {
          variant: (x + y) % 2 === 0 ? 'light' : 'dark',
        } satisfies TileComponent,
        [ComponentKeys.position]: { x, y } satisfies PositionComponent,
      });
    }
  }

  return world;
}
