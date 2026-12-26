import type Phaser from 'phaser';
import type { System } from '../../ecs/World';
import { ComponentKeys } from '../components';
import type {
  BuildingComponent,
  HoverComponent,
  PositionComponent,
  SelectionComponent,
  TileComponent,
} from '../components';
import type { GameEvents, GameWorld } from '../events';
import { IsometricRenderer } from '../rendering/IsometricRenderer';
import { getBuildings, getSettlement } from '../queries';
import { isValidPosition } from '../rules';

export class RenderSystem implements System<GameEvents> {
  private renderer?: IsometricRenderer;
  private dirty = true;

  constructor(private readonly scene: Phaser.Scene) {}

  init(world: GameWorld): void {
    this.renderer = new IsometricRenderer(this.scene.add.graphics());
    world.on('game:changed', () => {
      this.dirty = true;
    });
  }

  update(world: GameWorld): void {
    if (!this.renderer || !this.dirty) return;

    const settlement = getSettlement(world);
    const hover = world.requireComponent<HoverComponent>(settlement, ComponentKeys.hover);
    const selection = world.requireComponent<SelectionComponent>(
      settlement,
      ComponentKeys.selection,
    );
    const tiles = world.query(ComponentKeys.tile, ComponentKeys.position).map((entity) => {
      const position = world.requireComponent<PositionComponent>(entity, ComponentKeys.position);
      const tile = world.requireComponent<TileComponent>(entity, ComponentKeys.tile);
      return { position, variant: tile.variant };
    });
    const buildings = getBuildings(world).map((entity) => {
      const position = world.requireComponent<PositionComponent>(entity, ComponentKeys.position);
      const building = world.requireComponent<BuildingComponent>(entity, ComponentKeys.building);
      return { position, type: building.type };
    });
    const byDepth = (a: { position: PositionComponent }, b: { position: PositionComponent }) => {
      return a.position.x + a.position.y - (b.position.x + b.position.y) || a.position.x - b.position.x;
    };

    tiles.sort(byDepth);
    buildings.sort(byDepth);
    this.renderer.clear();

    for (const tile of tiles) {
      const hovered = hover.position?.x === tile.position.x && hover.position.y === tile.position.y;
      this.renderer.drawTile(tile.position, tile.variant, hovered);
    }
    for (const building of buildings) {
      this.renderer.drawBuilding(building.type, building.position);
    }
    if (selection.selected && hover.position && isValidPosition(hover.position)) {
      this.renderer.drawSelection(hover.position);
    }

    this.dirty = false;
  }
}
