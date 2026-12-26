import { describe, expect, it } from 'vitest';
import { advanceDay, createInitialState, placeBuilding } from './engine';
import type { GameState } from './types';

describe('game engine', () => {
  it('creates a playable initial state', () => {
    const state = createInitialState();

    expect(state.day).toBe(1);
    expect(state.population).toBe(4);
    expect(state.resources).toEqual({ gold: 120, wood: 100, food: 80 });
    expect(state.buildings).toHaveLength(0);
  });

  it('constructs a house and adds residents without mutating the previous state', () => {
    const initial = createInitialState();
    const result = placeBuilding(initial, 'house', { x: 2, y: 3 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.state.resources).toEqual({ gold: 100, wood: 70, food: 80 });
    expect(result.state.population).toBe(6);
    expect(result.state.buildings).toEqual([
      { id: 'building-1', type: 'house', x: 2, y: 3 },
    ]);
    expect(initial.buildings).toHaveLength(0);
    expect(initial.population).toBe(4);
  });

  it('rejects occupied and out-of-bounds tiles', () => {
    const initial = createInitialState();
    const built = placeBuilding(initial, 'farm', { x: 1, y: 1 });
    if (!built.ok) throw new Error('Expected farm construction to succeed');

    const occupied = placeBuilding(built.state, 'house', { x: 1, y: 1 });
    const outside = placeBuilding(built.state, 'house', { x: 8, y: 0 });

    expect(occupied).toEqual({ ok: false, error: 'That tile already has a building.' });
    expect(outside).toEqual({ ok: false, error: 'Buildings must be placed inside the map.' });
  });

  it('rejects construction when resources are insufficient', () => {
    const state: GameState = {
      ...createInitialState(),
      resources: { gold: 0, wood: 100, food: 80 },
    };

    const result = placeBuilding(state, 'lumber', { x: 0, y: 0 });

    expect(result).toEqual({ ok: false, error: 'Not enough resources for a Lumber camp.' });
  });

  it('produces resources and consumes food when advancing a day', () => {
    const state: GameState = {
      ...createInitialState(),
      resources: { gold: 10, wood: 20, food: 30 },
      buildings: [
        { id: 'building-1', type: 'lumber', x: 0, y: 0 },
        { id: 'building-2', type: 'farm', x: 1, y: 1 },
      ],
    };

    const next = advanceDay(state);

    expect(next.day).toBe(2);
    expect(next.resources).toEqual({ gold: 18, wood: 25, food: 32 });
    expect(next.population).toBe(4);
  });

  it('loses a resident when the settlement runs out of food', () => {
    const state: GameState = {
      ...createInitialState(),
      resources: { gold: 10, wood: 20, food: 2 },
    };

    const next = advanceDay(state);

    expect(next.resources.food).toBe(0);
    expect(next.population).toBe(3);
    expect(next.message).toContain('food shortage');
  });
});
