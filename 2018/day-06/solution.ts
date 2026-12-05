import fs from 'node:fs';
import { Point } from '../../common/structures/point.ts';

const input = fs.readFileSync('./input.txt', 'utf-8').trim();

function getPoints(input: string): Point[] {
    return input.split('\n')
        .map(line => {
            const [x, y] = line.trim().split(', ').map(Number);
            return new Point(x, y);
        });
}

function part1(points: Point[]): void {
    const _minX = Math.min(...points.map(p => p.x));
    const _minY = Math.min(...points.map(p => p.y));
    const _maxX = Math.max(...points.map(p => p.x));
    const _maxY = Math.max(...points.map(p => p.y));
    void _minX;
    void _minY;
    void _maxX;
    void _maxY;
}

function part2(_points: Point[]): void {
}

const points = getPoints(input);
console.log(points);
console.log("Part 1:", part1(points));
console.log("Part 2:", part2(points));
