import fs from 'node:fs';
import { Range } from '../../common/structures/range.ts';

function parseRange(range: string): Range<number> {
    const [start, end] = range.split("-");
    return new Range(parseInt(start), parseInt(end));
}

function parse(assignments: string[]): [Range<number>, Range<number>][] {
    return assignments.map(assignment => {
        const [r1, r2] = assignment.split(",").map(parseRange);
        return [r1, r2];
    });
}

function part1(assignments: [Range<number>, Range<number>][]): number {
    return assignments.filter(([a, b]) => a.consumes(b) || b.consumes(a)).length;
}

function part2(assignments: [Range<number>, Range<number>][]): number {
    return assignments.filter(([a, b]) => a.overlaps(b)).length;
}

const pairs = parse(fs.readFileSync('./input.txt', 'utf-8').split("\n"));
console.log("Part 1:", part1(pairs));
console.log("Part 2:", part2(pairs));
