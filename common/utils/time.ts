export function timeSolution<A extends unknown[], R>(fn: (...inputs: A) => R, ...inputs: A): R {
    console.time('debug');
    const result = fn(...inputs);
    console.timeEnd('debug');
    return result;
}
