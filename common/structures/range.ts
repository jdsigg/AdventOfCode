export class Range<T extends number | bigint = number> {
    isBigInt: boolean;
    start: T;
    end: T;

    constructor(start: number | string, end: number | string, isBigInt?: false);
    constructor(start: bigint | number | string, end: bigint | number | string, isBigInt: true);
    constructor(start: T, end: T, isBigInt: boolean);
    constructor(
        start: bigint | number | string,
        end: bigint | number | string,
        isBigInt = false,
    ) {
        this.isBigInt = isBigInt;
        this.start = (isBigInt ? BigInt(start) : Number(start)) as T;
        this.end = (isBigInt ? BigInt(end) : Number(end)) as T;
        if (this.start > this.end) {
            throw new Error(`Range start can't be larger than range end: [${start}, ${end}]`);
        }
    }

    consumes(range: Range<T>): boolean {
        if (this.isBigInt !== range.isBigInt) {
            throw new Error(`[consume] - Failed on ranges that aren't matching integer types: ${this}, ${range}`);
        }
        return this.start <= range.start && this.end >= range.end;
    }

    overlaps(range: Range<T>): boolean {
        if (this.isBigInt !== range.isBigInt) {
            throw new Error(`[overlaps] - Failed on ranges that aren't matching integer types: ${this}, ${range}`);
        }
        return !(this.start > range.end || this.end < range.start);
    }

    /**
     * Merge two ranges together.
     *
     * Returns 1 range if merged, or 2 ranges if disjoint.
     */
    static merge<T extends number | bigint>(r1: Range<T>, r2: Range<T>): [Range<T>] | [Range<T>, Range<T>] {
        if (r1.isBigInt !== r2.isBigInt) {
            throw new Error(`[static merge] - Failed on ranges that aren't matching integer types: ${r1}, ${r2}`);
        }
        // Case 1
        if (r1.consumes(r2)) {
            return [r1];
        }
        if (r2.consumes(r1)) {
            return [r2];
        }
        // Case 2
        if (!r1.overlaps(r2)) {
            return [r1, r2];
        }
        // Case 3
        if (r1.contains(r2.start)) {
            return [new Range(r1.start, r2.end, r1.isBigInt)];
        }
        return [new Range(r2.start, r1.end, r1.isBigInt)];
    }

    contains(v: T): boolean {
        return this.start <= v && this.end >= v;
    }
}
