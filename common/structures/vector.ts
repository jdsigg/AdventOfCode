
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
     * Returns the manhattan distance between this vec2 and v.
     */
    manhattanDistanceTo(v: Vec2): number {
        return Math.abs(this.x - v.x) + Math.abs(this.y - v.y);
    }
}