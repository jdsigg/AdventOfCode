import fs from 'node:fs';

const grid = fs
    .readFileSync('./input.txt', 'utf-8')
    .split('\n')
    .map((line) => line.split(''));

const DIRECTIONS = Object.freeze({
    UP: [-1, 0],
    RIGHT: [0, 1],
    DOWN: [1, 0],
    LEFT: [0, -1],
} as const);

type Direction = keyof typeof DIRECTIONS;
const DIRS = Object.keys(DIRECTIONS) as Direction[];

function translate(x: number, y: number, direction: Direction): [number, number] {
    const [moveX, moveY] = DIRECTIONS[direction];
    return [x + moveX, y + moveY];
}

// A grid of 4 bit numbers representing visits on a traversal.
function isRepeatVisit(x: number, y: number, direction: Direction, seen: number[][]): boolean {
    const index = DIRS.indexOf(direction);
    const mask = 1 << index;
    if ((seen[x][y] & mask) === mask) {
        return true;
    }
    seen[x][y] |= mask;
    return false;
}

function walkGrid(grid: string[][]): boolean {
    let currentDirection: Direction = 'UP';
    let [cX, cY] = grid
        .flatMap((line, x) => line.map((c, y): [number, number, string] => [x, y, c]))
        .filter(([, , c]) => c === '^')[0];

    // This is strictly used for part 2.
    // Originally, I used a set of [x, y, direction] - this would OOM.
    // I changed it to a map of [x, y] : direction - still OOM.
    // Now, an array of 4-bit numbers is used.
    const seen: number[][] = Array.from({ length: grid.length }, () => new Array<number>(grid[0].length).fill(0));

    while (grid[cX] && grid[cY]) {
        if (isRepeatVisit(cX, cY, currentDirection, seen)) {
            return false;
        }

        const [newX, newY] = translate(cX, cY, currentDirection);

        if (grid[newX] && grid[newX][newY] && grid[newX][newY] === '#') {
            // Turn 90 degrees.
            currentDirection = DIRS[(DIRS.indexOf(currentDirection) + 1) % DIRS.length];
        } else {
            // Move forward.
            grid[cX][cY] = 'X';
            cX = newX;
            cY = newY;
        }
    }

    return true;
}

function part1(grid: string[][]): void {
    const gridCopy: string[][] = JSON.parse(JSON.stringify(grid));
    walkGrid(gridCopy);
    console.log('Part 1:', gridCopy.flat().filter((c) => c === 'X').length);
}

function part2(grid: string[][]): void {
    let sum = 0;
    // This is slow, but works. Takes under a minute.
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            // The starting position can't be a blockage.
            if (grid[i][j] !== '^') {
                const gridCopy: string[][] = JSON.parse(JSON.stringify(grid));
                gridCopy[i][j] = '#';
                if (!walkGrid(gridCopy)) {
                    sum++;
                }
            }
        }
    }

    console.log('Part 2:', sum);
}

part1(grid);
part2(grid);
