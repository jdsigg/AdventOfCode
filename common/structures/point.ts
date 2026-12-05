/**
 * A class to represent a coordinate (x, y, z).
 */
export type Direction = 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';

export class Point {
    x: number;
    y: number;
    z: number;

    constructor(x: number | string, y: number | string, z: number | string = 0) {
        this.x = Number(x);
        this.y = Number(y);
        this.z = Number(z);
    }

    encode(): string {
        return `${this.x},${this.y}`;
    }

    static decode(p: string): Point {
        const [n1, n2] = p.split(',').map(Number);
        return new Point(n1, n2);
    }

    add(p: Point): Point {
        return new Point(p.x + this.x, p.y + this.y);
    }
}

export class Grid {
    static readonly NORTH = 'NORTH' as const;
    static readonly EAST = 'EAST' as const;
    static readonly SOUTH = 'SOUTH' as const;
    static readonly WEST = 'WEST' as const;

    static readonly DIRECTIONS_TO_TRANSLATION_VECTOR: Readonly<Record<Direction, readonly [number, number]>> = Object.freeze({
        NORTH: [-1, 0],
        EAST: [0, 1],
        SOUTH: [1, 0],
        WEST: [0, -1],
    });

    static neighbors(point: Point): [Point, Point, Point, Point] {
        return [
            Grid.translate(point, 'NORTH'),
            Grid.translate(point, 'EAST'),
            Grid.translate(point, 'SOUTH'),
            Grid.translate(point, 'WEST'),
        ];
    }

    static allNeighbors(point: Point): Point[] {
        const [n, e, s, w] = Grid.neighbors(point);
        return [
            n,
            Grid.translate(n, 'EAST'),
            e,
            Grid.translate(e, 'SOUTH'),
            s,
            Grid.translate(s, 'WEST'),
            w,
            Grid.translate(w, 'NORTH'),
        ];
    }

    static manhattanDistance(p1: Point, p2: Point): number {
        return Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
    }

    /**
     * Create an array of points that are a fixed Manhattan distance from another point.
     *
     * Include all distances from [1 - distance].
     */
    static getManhattanNeighbors(point: Point, distance: number): Point[] {
        const neighbors = new Set<string>();
        for (let i = 1; i <= distance; i++) {
            const north = point.add(new Point(-i, 0));
            const south = point.add(new Point(i, 0));
            const east = point.add(new Point(0, i));
            const west = point.add(new Point(0, -i));

            for (let j = 1; j <= i; j++) {
                // Walk the positive slope from south / west to east / north.
                neighbors.add(south.add(new Point(-j, j)).encode());
                neighbors.add(west.add(new Point(-j, j)).encode());
                // Walk the negative slope from north / west to east / south.
                neighbors.add(north.add(new Point(j, j)).encode());
                neighbors.add(west.add(new Point(j, j)).encode());
            }
            neighbors.add(north.encode());
            neighbors.add(south.encode());
            neighbors.add(east.encode());
            neighbors.add(west.encode());
        }

        return [...neighbors].map(Point.decode);
    }

    static translate(point: Point, direction: Direction): Point {
        const [dX, dY] = Grid.DIRECTIONS_TO_TRANSLATION_VECTOR[direction];
        return point.add(new Point(dX, dY));
    }

    static isValid(point: Point, grid: readonly (readonly unknown[] | string)[]): boolean {
        return point.x > 0 && point.x < grid.length && point.y > 0 && point.y < grid[point.x].length;
    }

    static isValidV2(point: Point, grid: readonly (readonly unknown[] | string)[]): boolean {
        return point.x >= 0 && point.x < grid.length && point.y >= 0 && point.y < grid[point.x].length;
    }

    /**
     * Transpose an MxN array.
     *
     * Assumes that every row in the grid has the same number of elements.
     */
    static transposeMatrix<T>(matrix: T[][]): T[][] {
        if (!matrix || matrix.length === 0 || matrix[0].length === 0) {
            return [];
        }

        const numRows = matrix.length;
        const numCols = matrix[0].length;

        const transposedMatrix: T[][] = Array.from({ length: numCols }, () => Array<T>(numRows));

        for (let i = 0; i < numRows; i++) {
            for (let j = 0; j < numCols; j++) {
                transposedMatrix[j][i] = matrix[i][j];
            }
        }

        return transposedMatrix;
    }

    static straightLineDistance(p1: Point, p2: Point): number {
        return Math.abs(
            Math.pow(p2.x - p1.x, 2) +
            Math.pow(p2.y - p1.y, 2) +
            Math.pow(p2.z - p1.z, 2),
        );
    }
}
