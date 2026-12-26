export type ResourceKey = 'gold' | 'wood' | 'food';
export type Resources = Record<ResourceKey, number>;
export type BuildingType = 'house' | 'lumber' | 'farm';

export interface Position {
  x: number;
  y: number;
}

export interface BuildingDefinition {
  name: string;
  cost: Partial<Resources>;
  description: string;
}
