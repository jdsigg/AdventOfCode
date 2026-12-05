import fs from 'node:fs';

const input: bigint[][] = fs.readFileSync('./input.txt', 'utf-8')
    .split('\n')
    .map(line => line.split(',').map(BigInt));

function abs(v1: bigint, v2: bigint): bigint {
    const r = v1 - v2;
    return 1n + (r < 0n ? -1n * r : r);
}

function part1(input: bigint[][]): string {
    let max = -1n;
    for (let i = 0; i < input.length; i++) {
        for (let j = i + 1; j < input.length; j++) {
            const [x1, y1] = input[i];
            const [x2, y2] = input[j];
            const area = abs(x2, x1) * abs(y2, y1);
            if (area > max) {
                max = area;
            }
        }
    }
    return max.toString();
}

function part2(_input: bigint[][]): void {

}

console.log("Part 1:", part1(input));
console.log("Part 2:", part2(input));
