/**
 * Counts letter occurrences in a collection.
 * 
 * Works by default with proper-hashing collection members. Optional hashing function should be provided otherwise.
 * 
 * @param collection
 */
function groupAndCountMembers(collection, hashFn = (x) => x) {
    const map = new Map();
    for (const x of collection) {
        const key = hashFn(x);
        const count = map.get(key) || 0;
        map.set(key, count + 1);
    }
    return map;
}


module.exports = { groupAndCountMembers };