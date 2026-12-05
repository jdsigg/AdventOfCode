import fs from 'node:fs';
import { groupAndCountMembers } from '../../common/utils/count.ts';

type Color = 'r' | 'o' | 'y' | 'g' | 'b' | 'v';

const input = fs.readFileSync('./input.txt', 'utf-8').split('') as Color[];

const COLOR_TO_POSITION: Readonly<Record<Color, number>> = {
    r: 0,
    o: 1,
    y: 2,
    g: 3,
    b: 4,
    v: 5,
};

function part1(input: Color[]): number {
    let curr: Color = 'r';
    let total = 0;
    for (const instruction of input) {
        if (instruction === curr) {
            total += 6;
            continue;
        }
        const from = COLOR_TO_POSITION[curr];
        const to = COLOR_TO_POSITION[instruction];
        let distance: number;
        if (from < to) {
            distance = to - from;
        } else {
            distance = 6 - (from - to);
        }
        total += distance;
        curr = instruction;
    }
    return total;
}

function part2(input: Color[]): number {
    const optimalInstructionOrder: Color[] = ['r', 'v', 'b', 'g', 'y', 'o'];
    const newInstruction: Color[] = [];
    const lettersToOccurrence = groupAndCountMembers(input);
    for (const letter of optimalInstructionOrder) {
        for (let i = 0; i < (lettersToOccurrence.get(letter) || 0); i++) {
            newInstruction.push(letter);
        }
    }
    return part1(newInstruction);
}

console.log("Part 1:", part1(input));
console.log("Part 2:", part2(input));
