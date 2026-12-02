const { groupAndCountMembers } = require('../../common/utils/count');
const fs = require('node:fs');
const input = fs.readFileSync('./input.txt', 'utf-8').split('');

const COLOR_TO_POSITION = {
    'r': 0,
    'o': 1,
    'y': 2,
    'g': 3,
    'b': 4,
    'v': 5,
}

function part1(input) {
    let curr = 'r';
    let total = 0;
    for (const instruction of input) {
        if (instruction === curr) {
            total += 6;
            continue;
        }
        let from = COLOR_TO_POSITION[curr];
        let to = COLOR_TO_POSITION[instruction];
        let distance;
        if (from < to) {
            distance = to - from;
        } else {
            distance = 6 - (from - to);
        }
        total += distance;
        curr = instruction
    }
    return total;
}

function part2(input) {
    const optimalInstructionOrder = ['r', 'v', 'b', 'g', 'y', 'o'];
    const newInstruction = [];
    const lettersToOccurrence = groupAndCountMembers(input);
    for (const letter of optimalInstructionOrder) {
        for (let i = 0; i < lettersToOccurrence.get(letter) || 0; i++) {
            newInstruction.push(letter);
        }
    }
    return part1(newInstruction);
}

console.log("Part 1:", part1(input));
console.log("Part 2:", part2(input));
