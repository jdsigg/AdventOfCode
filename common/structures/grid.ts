import { Vec2 } from "./vector.ts";

export const CARDINAL_DIRECTIONS = ['north', 'east', 'south', 'west'] as const;

export type CardinalDirection = (typeof CARDINAL_DIRECTIONS)[number];

export class Grid {

    /**
     * (X, Y) unit transitions for each cardinal direction.
     * 
     * Assumes a cartesian system.
     */
    private static readonly DIRECTION_TO_UNIT_VEC2: Record<CardinalDirection, Vec2> = {
        'north': new Vec2(0, 1),
        'east': new Vec2(1, 0),
        'south': new Vec2(0, -1),
        'west': new Vec2(-1, 0),
    }

    /**
     * (Row, Col) unit translations for each cardinal direction.
     * 
     * Assumes 2D array space.
     */
    private static readonly DIRECTION_TO_ARRAY_VEC2: Record<CardinalDirection, Vec2> = {
        'north': new Vec2(-1, 0),
        'east': new Vec2(0, 1),
        'south': new Vec2(1, 0),
        'west': new Vec2(0, -1),
    };

    static turnClockwise(d: CardinalDirection): CardinalDirection {
        const index = CARDINAL_DIRECTIONS.indexOf(d);
        return CARDINAL_DIRECTIONS[(index + 1) % 4];
    }

    static turnCounterClockwise(d: CardinalDirection): CardinalDirection {
        const index = CARDINAL_DIRECTIONS.indexOf(d);
        return CARDINAL_DIRECTIONS[(index + 3) % 4];
    }

    /**
     * For translating vec2 in cartesian space.
     */
    static getUnitVector(d: CardinalDirection): Vec2 {
        return this.DIRECTION_TO_UNIT_VEC2[d];
    }

    /**
     * For translating vec2 in 2d array space.
     */
    static getArrayUnitVector(d: CardinalDirection): Vec2 {
        return this.DIRECTION_TO_ARRAY_VEC2[d];
    }

    /**
     * Returns whether or not a vec2 is bounded by an array.
     * 
     * v.x is assumed to represent the row. v.y the col.
     * 
     * Array is assumed MxN, as in, each row is the same length. Same for cols.
     */
    static isPointValid(v: Vec2, arr: any[][]): boolean {
        return v.x >= 0 && v.x < arr.length && v.y >= 0 && v.y < arr[0].length;
    }
}