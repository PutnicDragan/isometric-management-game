import type { BuildingType, Position } from './types';

export const ComponentKeys = {
  settlement: 'settlement',
  resources: 'resources',
  population: 'population',
  day: 'day',
  selection: 'selection',
  message: 'message',
  hover: 'hover',
  tile: 'tile',
  position: 'position',
  building: 'building',
} as const;

export interface SettlementComponent {
  name: string;
}

export interface PopulationComponent {
  value: number;
}

export interface DayComponent {
  value: number;
}

export interface SelectionComponent {
  selected: BuildingType | null;
}

export interface MessageComponent {
  text: string;
}

export interface HoverComponent {
  position: Position | null;
}

export interface TileComponent {
  variant: 'light' | 'dark';
}

export interface PositionComponent extends Position {}

export interface BuildingComponent {
  type: BuildingType;
}
