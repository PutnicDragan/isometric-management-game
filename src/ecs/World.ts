export type EntityId = number;

export interface System<Events extends object> {
  init?(world: World<Events>): void;
  update?(world: World<Events>, delta: number): void;
}

type AnyListener<Events extends object> = (payload: Events[keyof Events]) => void;

export class World<Events extends object = Record<string, unknown>> {
  private nextEntityId = 1;
  private readonly entities = new Set<EntityId>();
  private readonly stores = new Map<string, Map<EntityId, unknown>>();
  private readonly listeners = new Map<keyof Events, Set<AnyListener<Events>>>();
  private readonly systems: System<Events>[] = [];

  createEntity(components: Record<string, unknown> = {}): EntityId {
    const entity = this.nextEntityId++;
    this.entities.add(entity);

    for (const [key, value] of Object.entries(components)) {
      this.addComponent(entity, key, value);
    }

    return entity;
  }

  destroyEntity(entity: EntityId): void {
    this.entities.delete(entity);
    for (const store of this.stores.values()) {
      store.delete(entity);
    }
  }

  addComponent<T>(entity: EntityId, key: string, component: T): void {
    let store = this.stores.get(key);
    if (!store) {
      store = new Map<EntityId, unknown>();
      this.stores.set(key, store);
    }
    store.set(entity, component);
  }

  removeComponent(entity: EntityId, key: string): void {
    this.stores.get(key)?.delete(entity);
  }

  getComponent<T>(entity: EntityId, key: string): T | undefined {
    return this.stores.get(key)?.get(entity) as T | undefined;
  }

  requireComponent<T>(entity: EntityId, key: string): T {
    const component = this.getComponent<T>(entity, key);
    if (component === undefined) {
      throw new Error(`Entity ${entity} is missing component "${key}".`);
    }
    return component;
  }

  hasComponent(entity: EntityId, key: string): boolean {
    return this.stores.get(key)?.has(entity) ?? false;
  }

  query(...keys: string[]): EntityId[] {
    if (keys.length === 0) return [...this.entities];

    const [first, ...rest] = keys;
    const store = this.stores.get(first);
    if (!store) return [];

    return [...store.keys()].filter((entity) => {
      return rest.every((key) => this.stores.get(key)?.has(entity));
    });
  }

  use(system: System<Events>): this {
    this.systems.push(system);
    system.init?.(this);
    return this;
  }

  update(delta: number): void {
    for (const system of [...this.systems]) {
      system.update?.(this, delta);
    }
  }

  on<K extends keyof Events>(event: K, listener: (payload: Events[K]) => void): () => void {
    const typedListener = listener as AnyListener<Events>;
    const listeners = this.listeners.get(event) ?? new Set<AnyListener<Events>>();
    listeners.add(typedListener);
    this.listeners.set(event, listeners);

    return () => {
      listeners.delete(typedListener);
    };
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const listeners = this.listeners.get(event);
    if (!listeners) return;

    for (const listener of [...listeners]) {
      listener(payload);
    }
  }
}
