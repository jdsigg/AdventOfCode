import fs from 'node:fs';

const input = fs.readFileSync('./input.txt', 'utf-8').split('\n');

type RecurseFn = (answer: bigint, inputs: number[], curr: bigint, index: number) => boolean;

function parseLine(line: string): [bigint, number[]] {
    const [answer, rest] = line.split(':');
    return [BigInt(answer), rest.trim().split(' ').map(Number)];
}

function canBeParsed(answer: bigint, inputs: number[], recurseFn: RecurseFn): boolean {
    return dfs(answer, inputs, BigInt(0), 0, recurseFn);
}

function dfs(answer: bigint, inputs: number[], curr: bigint, index: number, recurseFn: RecurseFn): boolean {
    // If the current result is larger then answer, we'll never get there.
    if (curr > answer) {
        return false;
    }

    if (index === inputs.length) {
        return curr === answer;
    }

    return recurseFn(answer, inputs, curr, index);
}

function solution(input: string[], recurseFn: RecurseFn): bigint {
    return input
        .map(parseLine)
        .filter(([answer, inputs]) => canBeParsed(answer, inputs, recurseFn))
        .map(([answer]) => answer)
        .reduce((a, b) => a + b);
}

function part1(answer: bigint, inputs: number[], curr: bigint, index: number): boolean {
    return (
        dfs(answer, inputs, curr + BigInt(inputs[index]), index + 1, part1) ||
        dfs(answer, inputs, curr * BigInt(inputs[index]), index + 1, part1)
    );
}

function part2(answer: bigint, inputs: number[], curr: bigint, index: number): boolean {
    return (
        dfs(answer, inputs, curr + BigInt(inputs[index]), index + 1, part2) ||
        dfs(answer, inputs, curr * BigInt(inputs[index]), index + 1, part2) ||
        dfs(answer, inputs, BigInt(curr.toString() + inputs[index]), index + 1, part2)
    );
}

console.log('Part 1:', solution(input, part1));
console.log('Part 2:', solution(input, part2));
