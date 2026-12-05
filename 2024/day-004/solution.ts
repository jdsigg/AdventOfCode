import fs from 'node:fs';

const grid = fs
    .readFileSync('./input.txt', 'utf-8')
    .split('\n')
    .map((line) => line.split(''));

const DIRECTIONS = Object.freeze({
    UP: [-1, 0],
    UP_RIGHT: [-1, 1],
    RIGHT: [0, 1],
    DOWN_RIGHT: [1, 1],
    DOWN: [1, 0],
    DOWN_LEFT: [1, -1],
    LEFT: [0, -1],
    UP_LEFT: [-1, -1],
} as const);

type Direction = keyof typeof DIRECTIONS;
type Coord = [number, number];

function translate(x: number, y: number, direction: Direction): Coord {
    const [moveX, moveY] = DIRECTIONS[direction];
    return [x + moveX, y + moveY];
}

function isPointValid(x: number, y: number, grid: string[][]): boolean {
    return x >= 0 && x < grid.length && y >= 0 && y < grid[x].length;
}

function part1(grid: string[][]): void {
    const XMAS = 'XMAS';
    function search(grid: string[][], direction: Direction, x: number, y: number, times: number): boolean {
        if (!times) {
            return true;
        }

        if (!isPointValid(x, y, grid)) {
            return false;
        }

        if (grid[x][y] !== XMAS[4 - times]) {
            return false;
        }

        const [newX, newY] = translate(x, y, direction);
        return search(grid, direction, newX, newY, times - 1);
    }

    let sum = 0;
    const directions = Object.keys(DIRECTIONS) as Direction[];
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            for (const direction of directions) {
                if (search(grid, direction, i, j, 4)) {
                    sum++;
                }
            }
        }
    }

    console.log('Part 1:', sum);
}

function part2(grid: string[][]): void {
    let sum = 0;

    function isMas(wordArray: Coord[]): boolean {
        return (
            wordArray
                .map(([i, j]) => grid[i][j])
                .sort()
                .join('') === 'AMS'
        );
    }

    function areAllPointsValid(pointArray: Coord[]): boolean {
        return pointArray.every(([i, j]) => isPointValid(i, j, grid));
    }

    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            if (grid[i][j] !== 'A') {
                continue;
            }
            const word1: Coord[] = [translate(i, j, 'UP_LEFT'), [i, j], translate(i, j, 'DOWN_RIGHT')];
            const word2: Coord[] = [translate(i, j, 'UP_RIGHT'), [i, j], translate(i, j, 'DOWN_LEFT')];

            if (!areAllPointsValid(word1) || !areAllPointsValid(word2)) {
                continue;
            }

            if (isMas(word1) && isMas(word2)) {
                sum++;
            }
        }
    }

    console.log('Part 2:', sum);
}

part1(grid);
part2(grid);
