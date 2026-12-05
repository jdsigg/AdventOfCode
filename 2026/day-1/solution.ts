import fs from 'node:fs';
import { groupAndCountMembers } from '../../common/utils/count.ts';

const input: number[] = fs.readFileSync('./input.txt', 'utf-8').split('\n').map(Number);

function solve(input: number[], reverse: boolean): number {
    const numberToOccurrence = groupAndCountMembers(input);

    // Top 3 for part 1, bottom 3 for part 2.
    const sortFn = (a: number, b: number): number =>
        reverse ?
            numberToOccurrence.get(a)! - numberToOccurrence.get(b)!
            : numberToOccurrence.get(b)! - numberToOccurrence.get(a)!;

    const nums = [...numberToOccurrence.keys()].sort(sortFn);
    return nums[0] * nums[1] * nums[2];
}

console.log("Part 1:", solve(input, /* reverse= */ false));
console.log("Part 1:", solve(input, /* reverse= */ true));
