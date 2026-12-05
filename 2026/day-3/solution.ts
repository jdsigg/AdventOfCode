import fs from 'node:fs';
import { Point } from '../../common/structures/point.ts';

const input: string[][] = fs.readFileSync('./input.txt', 'utf-8').split('\n').map(line => line.split(''));

function countSquareFromTopLeftCorner(point: Point, grid: string[][]): number {
    const { x, y } = point;
    const distanceToRightWall = grid[x].length - y;
    const distanceToSouthWall = grid.length - x;
    const min = Math.min(distanceToRightWall, distanceToSouthWall);

    if (min === 0) {
        return 0;
    }

    let squareCount = 0;
    for (let i = 1; i < min; i++) {
        const topRight = new Point(x, y + i);
        const bottomLeft = new Point(x + i, y);
        const bottomRight = new Point(x + i, y + i);
        const points = [point, topRight, bottomLeft, bottomRight];

        if (points.some(({ x, y }) => grid[x][y] === '.')) {
            continue;
        }
        squareCount++;
    }

    return squareCount;
}

function part1(grid: string[][]): number {
    let squareCount = 0;
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            const p = new Point(i, j);
            squareCount += countSquareFromTopLeftCorner(p, grid);
        }
    }
    return squareCount;
}

function part2(grid: string[][]): number {
    const points: Point[] = [];
    const pointSet = new Set<string>();
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            const cell = grid[i][j];
            if (cell === '#') {
                const p = new Point(i, j);
                points.push(p);
                pointSet.add(p.encode());
            }
        }
    }

    const squares = new Set<string>();
    for (let i = 0; i < points.length; i++) {
        const p1 = points[i];
        for (let j = i + 1; j < points.length; j++) {
            const p2 = points[j];
            // Assume [p1, p2] is the side of a square.
            // We can therefore compute the [p3, p4] and [p5, p6] that must exist to complete the square.
            const dY = p2.y - p1.y;
            const dX = p2.x - p1.x;

            const p3 = p1.add(new Point(-dY, dX));
            const p4 = p2.add(new Point(-dY, dX));
            if (pointSet.has(p3.encode()) && pointSet.has(p4.encode())) {
                const sq = [p1, p2, p3, p4].map(p => p.encode()).sort().join(`|`);
                squares.add(sq);
            }

            const p5 = p1.add(new Point(dY, -dX));
            const p6 = p2.add(new Point(dY, -dX));
            if (pointSet.has(p5.encode()) && pointSet.has(p6.encode())) {
                const sq = [p1, p2, p5, p6].map(p => p.encode()).sort().join(`|`);
                squares.add(sq);
            }
        }
    }
    return squares.size;
}

console.log("Part 1:", part1(input));
console.log("Part 2:", part2(input));
