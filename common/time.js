function timeSolution(fn, ...inputs) {
    console.time('debug');
    const result = fn(...inputs);
    console.timeEnd('debug');
    return result;
}

module.exports = { timeSolution };