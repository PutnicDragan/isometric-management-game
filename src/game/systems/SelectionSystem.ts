import type { System } from '../../ecs/World';
import { ComponentKeys } from '../components';
import type { SelectionComponent } from '../components';
import { BUILDING_DEFINITIONS } from '../config';
import type { GameEvents, GameWorld } from '../events';
import { emitChanged, setMessage } from '../mutations';
import { getSettlement } from '../queries';

export class SelectionSystem implements System<GameEvents> {
  init(world: GameWorld): void {
    world.on('game:selectionRequested', ({ type }) => {
      const settlement = getSettlement(world);
      const selection = world.requireComponent<SelectionComponent>(
        settlement,
        ComponentKeys.selection,
      );
      const selected = type === null ? null : selection.selected === type ? null : type;

      world.addComponent(settlement, ComponentKeys.selection, { selected } satisfies SelectionComponent);
      setMessage(
        world,
        selected
          ? `${BUILDING_DEFINITIONS[selected].name} selected. ${BUILDING_DEFINITIONS[selected].description}`
          : 'Building selection cancelled.',
      );
      emitChanged(world);
    });
  }
}
