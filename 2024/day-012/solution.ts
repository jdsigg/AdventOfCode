import fs from 'node:fs';

const input = fs
    .readFileSync('./input.txt', 'utf-8')
    .split('\n')
    .map((line) => line.split(''));

const DIRECTIONS = Object.freeze({
    LEFT: [0, -1],
    DOWN: [1, 0],
    RIGHT: [0, 1],
    UP: [-1, 0],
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

function pointStr(x: number, y: number): string {
    return `${x}|${y}`;
}

function plantKey([x, y]: Coord): string {
    return `${x},${y}`;
}

function pointFromStr(str: string): Coord {
    const [x, y] = str.split(',').map(Number);
    return [x, y];
}

function buildRegion(x: number, y: number, input: string[][]): Coord[] {
    const plotLabel = input[x][y];
    const curr: Coord[] = [[x, y]];
    const seen = new Set<string>();
    const plot: Coord[] = [];
    while (curr.length > 0) {
        const [pX, pY] = curr.shift()!;
        if (!isPointValid(pX, pY, input) || input[pX][pY] !== plotLabel || seen.has(pointStr(pX, pY))) {
            continue;
        }
        seen.add(pointStr(pX, pY));
        plot.push([pX, pY]);

        curr.push([pX + 1, pY]);
        curr.push([pX - 1, pY]);
        curr.push([pX, pY + 1]);
        curr.push([pX, pY - 1]);
    }

    return plot;
}

function getRegionPointsToNumberOfNeighbors(region: Coord[]): Record<string, number> {
    // Assume each region's plant has no neighbors.
    const plantToNeighbors: Record<string, number> = {};
    for (const plant of region) {
        plantToNeighbors[plantKey(plant)] = 4;
    }

    // Go back over every plant and calculate its possible neighbors.
    // For each neighbor that exists, reduce the neighbor's fence count.
    for (const [pX, pY] of region) {
        const l = plantKey([pX - 1, pY]);
        const r = plantKey([pX + 1, pY]);
        const u = plantKey([pX, pY - 1]);
        const d = plantKey([pX, pY + 1]);

        if (l in plantToNeighbors) {
            plantToNeighbors[l]--;
        }

        if (r in plantToNeighbors) {
            plantToNeighbors[r]--;
        }

        if (u in plantToNeighbors) {
            plantToNeighbors[u]--;
        }

        if (d in plantToNeighbors) {
            plantToNeighbors[d]--;
        }
    }

    return plantToNeighbors;
}

function fenceCost(region: Coord[]): number {
    const numNeighborsByPlants = getRegionPointsToNumberOfNeighbors(region);
    return (
        region.length *
        Object.keys(numNeighborsByPlants)
            .map((k) => numNeighborsByPlants[k])
            .reduce((a, b) => a + b)
    );
}

function getSubRegion(
    x: number,
    y: number,
    input: string[][],
    regionType: string,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
): [boolean, Coord[]] {
    const seen = new Set<string>();
    const curr: Coord[] = [[x, y]];
    const subRegion: Coord[] = [];
    while (curr.length > 0) {
        const [pX, pY] = curr.pop()!;

        // If we hit the bounds of the parent region, stop.
        if (input[pX][pY] === regionType) {
            continue;
        }

        // If we are at the bounds of the parent region, this BFS cannot represent a sub-region.
        if (pX === maxX || pX === minX || pY === maxY || pY === minY) {
            return [false, subRegion];
        }

        // Stop if we are retracing our steps.
        if (seen.has(pointStr(pX, pY))) {
            continue;
        }

        // Otherwise, expand the sub-region.
        seen.add(pointStr(pX, pY));
        subRegion.push([pX, pY]);

        curr.push([pX + 1, pY]);
        curr.push([pX - 1, pY]);
        curr.push([pX, pY + 1]);
        curr.push([pX, pY - 1]);
    }
    return [true, subRegion];
}

function leftHandRule(region: Coord[], ignoredTurns: Set<string>): number {
    const neighborsByPlants = getRegionPointsToNumberOfNeighbors(region);
    const perimeter: Record<string, number> = JSON.parse(JSON.stringify(neighborsByPlants));
    // A valid place to start the left-hand rule is from a perimeter point that does not
    // touch a sub-region.

    for (const key of Object.keys(neighborsByPlants)) {
        // We will only ever want to operate on perimeter keys, so remove non-perimeters.
        if (perimeter[key] === 0) {
            delete perimeter[key];
        }
    }

    // Find the first perimeter point that neighbors no sub-regions.
    let curr: Coord | undefined = undefined;
    for (const key of Object.keys(perimeter)) {
        const [pX, pY] = pointFromStr(key);
        const neighbors = (
            [
                [pX + 1, pY],
                [pX - 1, pY],
                [pX, pY + 1],
                [pX, pY - 1],
            ] as Coord[]
        ).map(([x, y]) => pointStr(x, y));
        if (neighbors.every((n) => !ignoredTurns.has(n))) {
            curr = [pX, pY];
            break;
        }
    }

    if (!curr) {
        throw new Error('Failed to find perimeter start point');
    }

    const [cX, cY] = curr;
    // The direction we go in to start matters. After that, it is systematic.
    let currDirection: Direction;
    if (!neighborsByPlants[plantKey([cX - 1, cY])]) {
        curr = [cX - 1, cY];
        currDirection = 'LEFT';
    } else if (!neighborsByPlants[plantKey([cX + 1, cY])]) {
        curr = [cX + 1, cY];
        currDirection = 'RIGHT';
    } else if (!neighborsByPlants[plantKey([cX, cY - 1])]) {
        curr = [cX, cY - 1];
        currDirection = 'DOWN';
    } else {
        curr = [cX, cY + 1];
        currDirection = 'UP';
    }

    // curr is on the outside of the perimeter.
    // Left hand (direction-specific) is on the perimeter.

    // Going LEFT, perimeter is DOWN
    // Going DOWN, perimeter is RIGHT
    // Going RIGHT, perimeter is UP
    // Going UP, perimeter is LEFT
    const leftHandMap: Record<Direction, Direction> = {
        LEFT: 'DOWN',
        DOWN: 'RIGHT',
        RIGHT: 'UP',
        UP: 'LEFT',
    };

    // Walk the perimeter, incrementing fence count when we turn.
    let fenceCount = 0;
    const dirs = Object.keys(DIRECTIONS) as Direction[];
    const start = pointStr(curr[0], curr[1]);
    let startSeen = false;
    while (true) {
        const [curX, curY] = curr;
        if (pointStr(curX, curY) === start) {
            if (startSeen) {
                break;
            }
            startSeen = true;
        }

        const leftHand = translate(curX, curY, leftHandMap[currDirection]);
        // If we are next to the perimeter, try to walk forward.
        if (perimeter[plantKey(leftHand)]) {
            const next = translate(curX, curY, currDirection);
            // If where we walk is the perimeter, we need to turn right instead.
            if (perimeter[plantKey(next)]) {
                const currInd = dirs.indexOf(currDirection) - 1;
                if (currInd === -1) {
                    currDirection = dirs[dirs.length - 1];
                } else {
                    currDirection = dirs[currInd];
                }

                fenceCount++;
                continue;
            }
            // Walk forward.
            curr = next;
            continue;
        }

        // We have to turn and step forward.
        currDirection = dirs[(dirs.indexOf(currDirection) + 1) % dirs.length];
        curr = translate(curX, curY, currDirection);
        // Turning means a new fence.
        fenceCount++;
    }

    return fenceCount;
}

/**
 * Regions are amorphous blobs of squares in a grid. There are two types of blobs:
 * - One overarching blob of type X plants
 * - Multiple smaller blobs plants that aren't of type X
 *
 * Given the plants in the X-type blob...
 * 1. Find all sub-blobs (consider all sub-blobs to be the same plant type)
 * 2. Use the left-hand rule to count fences on blob X
 * 3. For each sub-blob, use the left-hand rule
 * 4. Return the sum.
 */
function fenceCostV2(region: Coord[], input: string[][]): number {
    // Step 1: Find sub-blobs.
    let minX = Number.MAX_SAFE_INTEGER;
    let minY = Number.MAX_SAFE_INTEGER;
    let maxX = -1;
    let maxY = -1;

    for (const [pX, pY] of region) {
        minX = Math.min(minX, pX);
        minY = Math.min(minY, pY);
        maxX = Math.max(maxX, pX);
        maxY = Math.max(maxY, pY);
    }

    const [fX, fY] = [region[0][0], region[0][1]];
    const regionType = input[fX][fY];
    const subRegions: Coord[][] = [];
    const seenSubRegionPoints = new Set<string>();
    for (let i = minX + 1; i < maxX; i++) {
        for (let j = minY + 1; j < maxY; j++) {
            if (input[i][j] === regionType || seenSubRegionPoints.has(pointStr(i, j))) {
                continue;
            }
            const [isSubRegion, seenPoints] = getSubRegion(i, j, input, regionType, minX, maxX, minY, maxY);
            if (isSubRegion) {
                subRegions.push(seenPoints);
            }
            seenPoints.forEach(([x, y]) => seenSubRegionPoints.add(pointStr(x, y)));
        }
    }

    // Step 2 / 3: Left hand rule for the main regions.
    const ignoredTurns = new Set<string>();
    subRegions
        .flatMap((subRegion) => subRegion.map(([x, y]) => pointStr(x, y)))
        .forEach((s) => ignoredTurns.add(s));
    let fenceLength = leftHandRule(region, ignoredTurns);
    for (const subRegion of subRegions) {
        const subFenceCount = leftHandRule(subRegion, new Set());
        fenceLength += subFenceCount;
    }

    // Step 4.
    return region.length * fenceLength;
}

function solution(input: string[][]): void {
    const seenPoints = new Set<string>();
    const regions: Coord[][] = [];
    for (let i = 0; i < input.length; i++) {
        for (let j = 0; j < input[i].length; j++) {
            if (!seenPoints.has(pointStr(i, j))) {
                const region = buildRegion(i, j, input);
                regions.push(region);
                // To avoid rebuilding the same region twice.
                for (const [pX, pY] of region) {
                    seenPoints.add(pointStr(pX, pY));
                }
            }
        }
    }

    console.log('Part 1:', regions.map(fenceCost).reduce((a, b) => a + b));
    console.log(
        'Part 2:',
        regions.map((region) => fenceCostV2(region, input)).reduce((a, b) => a + b),
    );
}

solution(input);
