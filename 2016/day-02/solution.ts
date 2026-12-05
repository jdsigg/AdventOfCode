import fs from 'node:fs';
import { Vec2 } from '../../common/structures/vector.ts';
import { Grid } from '../../common/structures/grid.ts';
import type { CardinalDirection } from '../../common/structures/grid.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');

const P1_KEYPAD: string[][] = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
];

const P2_KEYPAD: string[][] = [
    ['x', 'x', '1', 'x', 'x'],
    ['x', '2', '3', '4', 'x'],
    ['5', '6', '7', '8', '9'],
    ['x', 'A', 'B', 'C', 'x'],
    ['x', 'x', 'D', 'x', 'x'],
];

function solve(lines: string[], keypad: string[][], start: Vec2): string {
    let curr = start;
    const code: string[] = [];
    for (const line of lines) {
        for(const move of line) {
            let direction: CardinalDirection;
            switch (move) {
                case 'U':
                    direction = 'north';
                    break;
                case 'D':
                    direction = 'south';
                    break;
                case 'R':
                    direction = 'east';
                    break;
                case 'L':
                    direction = 'west';
                    break;
            }
            const temp = curr.copy().add(Grid.getArrayUnitVector(direction!));
            if (!Grid.isPointValid(temp, keypad) || keypad[temp.x][temp.y] === 'x') {
                continue;
            }
            curr = temp;
        }
        code.push(keypad[curr.x][curr.y]);
    }
    return code.join('');
}

console.log('Part 1:', solve(input, P1_KEYPAD, new Vec2(1, 1)));
console.log('Part 2:', solve(input, P2_KEYPAD, new Vec2(2, 0)));
