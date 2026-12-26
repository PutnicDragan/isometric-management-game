import { describe, expect, it, vi } from 'vitest';
import { World } from './World';

interface TestEvents {
  valueChanged: { value: number };
}

describe('ECS world', () => {
  it('creates entities and queries them by components', () => {
    const world = new World<TestEvents>();
    const first = world.createEntity({ position: { x: 1, y: 2 }, name: 'first' });
    const second = world.createEntity({ position: { x: 3, y: 4 } });

    expect(world.getComponent<{ x: number; y: number }>(first, 'position')).toEqual({ x: 1, y: 2 });
    expect(world.query('position')).toEqual([first, second]);
    expect(world.query('position', 'name')).toEqual([first]);
  });

  it('adds, removes, and destroys components and entities', () => {
    const world = new World<TestEvents>();
    const entity = world.createEntity({ name: 'first' });

    world.addComponent(entity, 'position', { x: 1, y: 2 });
    expect(world.hasComponent(entity, 'position')).toBe(true);

    world.removeComponent(entity, 'name');
    expect(world.hasComponent(entity, 'name')).toBe(false);

    world.destroyEntity(entity);
    expect(world.query()).toHaveLength(0);
    expect(world.hasComponent(entity, 'position')).toBe(false);
  });

  it('emits events and supports unsubscribing', () => {
    const world = new World<TestEvents>();
    const listener = vi.fn();
    const unsubscribe = world.on('valueChanged', listener);

    world.emit('valueChanged', { value: 2 });
    unsubscribe();
    world.emit('valueChanged', { value: 3 });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ value: 2 });
  });

  it('initializes and updates registered systems', () => {
    const world = new World<TestEvents>();
    const calls: string[] = [];

    world.use({
      init: () => calls.push('init:first'),
      update: () => calls.push('update:first'),
    });
    world.use({
      init: () => calls.push('init:second'),
      update: () => calls.push('update:second'),
    });
    world.update(16);

    expect(calls).toEqual([
      'init:first',
      'init:second',
      'update:first',
      'update:second',
    ]);
  });
});
