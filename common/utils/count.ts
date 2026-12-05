/**
 * Counts element occurrences in a collection.
 *
 * Works by default with proper-hashing collection members. Optional hashing function should be provided otherwise.
 */
export function groupAndCountMembers<T>(collection: Iterable<T>): Map<T, number>;
export function groupAndCountMembers<T, K>(collection: Iterable<T>, hashFn: (x: T) => K): Map<K, number>;
export function groupAndCountMembers<T, K = T>(
    collection: Iterable<T>,
    hashFn: (x: T) => K = (x) => x as unknown as K,
): Map<K, number> {
    const map = new Map<K, number>();
    for (const x of collection) {
        const key = hashFn(x);
        const count = map.get(key) || 0;
        map.set(key, count + 1);
    }
    return map;
}
