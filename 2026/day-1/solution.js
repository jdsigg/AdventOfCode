const fs = require('node:fs');
const { groupAndCountMembers } = require('../../common/utils/count');
const input = fs.readFileSync('./input.txt', 'utf-8').split('\n').map(Number);

function solve(input, reverse) {
    const numberToOccurrence = groupAndCountMembers(input);

    // Top 3 for part 1, bottom 3 for part 2.
    const sortFn = (a, b) =>
        reverse ?
            numberToOccurrence.get(a) - numberToOccurrence.get(b)
            : numberToOccurrence.get(b) - numberToOccurrence.get(a);

    const nums = [...numberToOccurrence.keys()].sort(sortFn);
    return nums[0] * nums[1] * nums[2];
}

console.log("Part 1:", solve(input, /* reverse= */ false));
console.log("Part 1:", solve(input, /* reverse= */ true));