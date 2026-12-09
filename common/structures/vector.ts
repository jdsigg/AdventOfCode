
/**
 * A vector that has two dimensions.
 */
export class Vec2 {
    public x: number;
    public y: number;

    public static readonly ORIGIN: Vec2 = new Vec2(0, 0);

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    /**
     * Creates a copy of this vec2.
     * 
     * @returns a new vec2 that mirrors this one.
     */
    copy() {
        return new Vec2(this.x, this.y);
    }

    /**
     * Adds a vec2 to this vec2.
     * 
     * @param v The vec2 to add.
     * @returns This vec2.
     */
    add(v: Vec2): Vec2 {
        this.x += v.x;
        this.y += v.y;

        return this;
    }

    /**
     * Scales this vec2 by a scalar.
     * 
     * @param n The scalar to scale this vec2 by.
     * @returns This vec2. 
     */
    scale(n: number) {
        this.x *= n;
        this.y *= n;

        return this;
    }

    /**
     * Returns a stringified representation of this vec2.
     */
    encode(): string {
        return `${this.x},${this.y}`;
    }

    /**
     * Returns whether the components of this vec2 equal another's.
     */
    equals(v: Vec2): boolean {
        return this.x === v.x && this.y === v.y;
    }

    /**
     * Returns the manhattan distance between this vec2 and v.
     */
    manhattanDistanceTo(v: Vec2): number {
        return Math.abs(this.x - v.x) + Math.abs(this.y - v.y);
    }

    /**
     * Returns all points that are at within `distance` manhattan distance from this vec2.
     * 
     * @param radiusOnly returns only `distance` points if set to true.
     */
    neighborsWithinAtLeastManhattanDistance(distance: number, radiusOnly = false): Vec2[] {
        if (distance < 0) {
            return [];
        }
        const points: Vec2[] = [];
        // Walk lines with slope = 1 from the (bottom, right) of the square formed by N distance.
        let left = this.copy().add(new Vec2(0, -distance));
        let right = this.copy().add(new Vec2(distance, 0));
        const slope = new Vec2(1, 1);
        const stepTransition = new Vec2(-1, 1);
        for (let i = 0; i < distance + 1; i++) {
            const leftCopy = left.copy();
            // Walk the slope = 1 line from left to right
            while (!leftCopy.equals(right)) {
                points.push(leftCopy.copy());
                leftCopy.add(slope);
            }
            points.push(right.copy());
            // Move to the next line.
            left.add(stepTransition);
            right.add(stepTransition);
        }
        
        // Re-do the approach above, but on the inner step lines that were missed above.
        left = this.copy().add(new Vec2(0, 1 - distance));
        right = this.copy().add(new Vec2(distance - 1, 0));
        for (let i = 0; i < distance; i++) {
            const leftCopy = left.copy();
            // Walk the same slope = 1 line.
            while(!leftCopy.equals(right)) {
                points.push(leftCopy.copy());
                leftCopy.add(slope);
            }
            points.push(right.copy());
            // Move to the next line.
            left.add(stepTransition);
            right.add(stepTransition);
        }

        if (!radiusOnly) {
            return points;
        }
        return points.filter(p => this.manhattanDistanceTo(p) === distance);
    }
}