import fs from 'node:fs';
import { Point } from '../../common/structures/point.ts';

class Claim {
    id: number;
    xS: number;
    yS: number;
    dX: number;
    dY: number;

    constructor(id: number, xS: number, yS: number, dX: number, dY: number) {
        this.id = id;
        this.xS = xS;
        this.yS = yS;
        this.dX = dX;
        this.dY = dY;
    }
}

const input: Claim[] =
    fs.readFileSync('./input.txt', 'utf-8').trim().split('\n')
        .map(line => line.split(' '))
        .map(([idStr, _, pointStr, dimStr]) => {
            const id = parseInt(idStr.slice(1));
            const [xS, xY] = pointStr.slice(0, -1).split(',').map(Number);
            const [dX, dY] = dimStr.split('x').map(Number);
            return new Claim(id, xS, xY, dX, dY);
        });

function buildOccurrenceMap(input: Claim[]): Map<string, number> {
    const seen = new Map<string, number>();
    for (const claim of input) {
        const { xS, yS, dX, dY } = claim;
        for (let i = xS; i < xS + dX; i++) {
            for (let j = yS; j < yS + dY; j++) {
                const p = new Point(i, j);
                const occ = seen.get(p.encode()) || 0;
                seen.set(p.encode(), occ + 1);
            }
        }
    }

    return seen;
}

function part1(input: Claim[]): number {
    return [...buildOccurrenceMap(input).values()].filter(x => x > 1).length;
}

function part2(input: Claim[]): number | undefined {
    const occurrenceMap = buildOccurrenceMap(input);
    for (const claim of input) {
        let isIsolated = true;
        const { id, xS, yS, dX, dY } = claim;
        for (let i = xS; i < xS + dX; i++) {
            for (let j = yS; j < yS + dY; j++) {
                const p = new Point(i, j);
                if (occurrenceMap.get(p.encode()) !== 1) {
                    isIsolated = false;
                }
            }
        }
        if (isIsolated) {
            return id;
        }
    }
    return undefined;
}

console.log("Part 1:", part1(input));
console.log("Part 2:", part2(input));
