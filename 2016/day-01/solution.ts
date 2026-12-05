import fs from 'node:fs';
import { Vec2 } from '../../common/structures/vector.ts';
import { Grid, type CardinalDirection } from '../../common/structures/grid.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split(', ');

function part1(lines: string[]): number {
    const start = Vec2.ORIGIN.copy();
    let direction: CardinalDirection = 'north';
    for (const line of lines) {
        const turn = line[0];
        const delta = Number(line.slice(1));
        if (turn === 'R') {
            direction = Grid.turnClockwise(direction);
        } else {
            direction = Grid.turnCounterClockwise(direction);
        }
        const translation = Grid.getUnitVector(direction).copy().scale(delta);
        start.add(translation);
    }
    return start.manhattanDistanceTo(Vec2.ORIGIN);
}

function part2(lines: string[]): number {
    const start = Vec2.ORIGIN.copy();
    let direction: CardinalDirection = 'north';
    const seen = new Set<string>();
    for (const line of lines) {
        const turn = line[0];
        const delta = Number(line.slice(1));
        if (turn === 'R') {
            direction = Grid.turnClockwise(direction);
        } else {
            direction = Grid.turnCounterClockwise(direction);
        }
        const translation = Grid.getUnitVector(direction).copy();
        for (let i = 0; i < delta; i++) {
            const vKey = start.encode();
            if (seen.has(vKey)) {
                return start.manhattanDistanceTo(Vec2.ORIGIN);
            }
            seen.add(vKey);
            start.add(translation);
        }
    }
    return -1;
}

console.log('Part 1:', part1(input));
console.log('Part 2:', part2(input));
