/**
 * A class for efficiently merging disjoint sets together.
 */
export class UnionFind {
    parent: number[];
    size: number[];
    count: number;

    constructor(size: number) {
        this.parent = Array.from({ length: size }, (_, i) => i);
        this.size = Array<number>(size).fill(1);
        this.count = size;
    }

    find(i: number): number {
        while (i !== this.parent[i]) {
            this.parent[i] = this.parent[this.parent[i]];
            i = this.parent[i];
        }
        return i;
    }

    merge(i: number, j: number): void {
        const r1 = this.find(i);
        const r2 = this.find(j);

        if (r1 === r2) {
            // The nodes already share the same set.
            return;
        }

        if (this.size[r1] > this.size[r2]) {
            this.parent[r2] = this.parent[r1];
            this.size[r1] += this.size[r2];
        } else {
            this.parent[r1] = this.parent[r2];
            this.size[r2] += this.size[r1];
        }
        this.count--;
    }
}
