import type Phaser from 'phaser';
import type { System } from '../../ecs/World';
import { ComponentKeys } from '../components';
import type { DayComponent, MessageComponent, PopulationComponent, SelectionComponent } from '../components';
import { BUILDING_DEFINITIONS } from '../config';
import type { GameEvents, GameWorld } from '../events';
import { UiView } from '../rendering/UiView';
import { getBuildings, getSettlement } from '../queries';
import { canAfford } from '../rules';
import type { Resources } from '../types';

export class UiSystem implements System<GameEvents> {
  private view?: UiView;
  private dirty = true;

  constructor(private readonly scene: Phaser.Scene) {}

  init(world: GameWorld): void {
    this.view = new UiView(this.scene, {
      onSelect: (type) => world.emit('game:selectionRequested', { type }),
      onEndDay: () => world.emit('game:dayAdvanceRequested', undefined),
    });
    world.on('game:changed', () => {
      this.dirty = true;
    });
  }

  update(world: GameWorld): void {
    if (!this.view || !this.dirty) return;

    const settlement = getSettlement(world);
    const resources = world.requireComponent<Resources>(settlement, ComponentKeys.resources);
    const population = world.requireComponent<PopulationComponent>(
      settlement,
      ComponentKeys.population,
    );
    const day = world.requireComponent<DayComponent>(settlement, ComponentKeys.day);
    const message = world.requireComponent<MessageComponent>(settlement, ComponentKeys.message);
    const selection = world.requireComponent<SelectionComponent>(
      settlement,
      ComponentKeys.selection,
    );

    this.view.update({
      day: day.value,
      resources,
      population: population.value,
      buildingCount: getBuildings(world).length,
      message: message.text,
      selected: selection.selected,
      affordable: {
        house: canAfford(resources, BUILDING_DEFINITIONS.house),
        lumber: canAfford(resources, BUILDING_DEFINITIONS.lumber),
        farm: canAfford(resources, BUILDING_DEFINITIONS.farm),
      },
    });
    this.dirty = false;
  }
}
