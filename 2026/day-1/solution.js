const fs = require('node:fs');
const { timeSolution } = require('../../common/time');
const input = fs.readFileSync('./input.txt', 'utf-8').split('\n').map(Number);

function solve(input, reverse) {
    const map = new Map();
    for (const line of input) {
        const count = map.get(line) || 0;
        map.set(line, count + 1);
    }

    // Top 3 for part 1, bottom 3 for part 2.
    const sortFn = (a, b) => reverse ? map.get(a) - map.get(b) : map.get(b) - map.get(a);
    
    const nums = [...map.keys()].sort(sortFn);
    return nums[0] * nums[1] * nums[2];
}

console.log("Part 1:", solve(input, /* reverse= */ false));
console.log("Part 1:", solve(input, /* reverse= */ true));