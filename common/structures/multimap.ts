/**
 * Syntax sugar for Map<K, Set<V>>.
 * 
 * Enables multi-referencing values by key.
 */
export class Multimap<K, V> {
  private map = new Map<K, Set<V>>();

  add(key: K, value: V): void {
    let values = this.map.get(key);
    if (!values) {
      values = new Set<V>();
      this.map.set(key, values);
    }
    values.add(value);
  }

  get(key: K): ReadonlySet<V> | undefined {
    return this.map.get(key);
  }

  has(key: K): boolean {
    return this.map.has(key);
  }

  deleteEntry(key: K, value: V): boolean {
    const values = this.map.get(key);
    if (!values) {
        return false;
    }
    const deleted = values.delete(value);
    if (values.size === 0) {
      this.map.delete(key);
    }
    return deleted;
  }

  deleteKey(key: K): boolean {
    return this.map.delete(key);
  }
}
