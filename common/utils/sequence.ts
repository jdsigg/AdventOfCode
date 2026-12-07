/**
 * Generator for collection permutations of an array with fixed size.
 */
export function* permutations<T>(arr: T[], size: number): Generator<T[]> {
    if (size <= 0) {
        yield [];
        return;
    }
    if (size > arr.length) {
        return;
    }

    const curr: T[] = [];
    const used = new Array(arr.length).fill(false);

    function* permute(): Generator<T[]> {
        if (curr.length === size) {
            yield [...curr];
            return;
        }

        for (let i = 0; i < arr.length; i++) {
            if (used[i]) continue;

            used[i] = true;
            curr.push(arr[i]);

            // Delegate recursion to the generator
            yield* permute();

            curr.pop();
            used[i] = false;
        }
    }

    yield* permute();
}

/**
 * Generates all permutations for an array up to a certain size.
 */
export function* allPermutationsUpToSize<T>(
    arr: T[],
    maxSize: number = arr.length
): Generator<T[]> {
    const size = Math.min(maxSize, arr.length);

    for (let i = 1; i <= size; i++) {
        yield* permutations(arr, i);
    }
}