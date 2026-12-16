import fs from 'node:fs';
import { Multimap } from '../../common/structures/multimap.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');

interface Input {
    seed: string,
    start: number,
    length: number
};

function parseInput(input: string[]): Input {
    const splits = input.map(line => line.split(": ")[1]);
    return {
        seed: splits[0],
        // "Nth" letter in array is actually N - 1.
        start: Number(splits[1]) - 1,
        length: Number(splits[2]),
    };
}

function part1(input: Input): string {
    const password: string[] = [...input.seed];
    let windowLength = 1;
    let index = 0;
    while (password.length < (input.length + input.start)) {
        const toAdd = password.slice(index, index + windowLength).reverse();
        for (const letter of toAdd) {
            password.push(letter);
        }
        index++;
        windowLength++;
    }
    return password.slice(input.start, input.start + input.length).join('');
}

function part2(input: Input): number {
    void input;
    return 0;
}

const parsedInput = parseInput(input);
console.log('Part 1:', part1(parsedInput));
console.log('Part 2:', part2(parsedInput));
