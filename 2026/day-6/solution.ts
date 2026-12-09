import fs from 'node:fs';
import { Edge, Graph, Node } from '../../common/structures/graph.ts';
import { Queue } from '../../common/structures/queue.ts';
import { Vec2 } from '../../common/structures/vector.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');

function buildGraph(input: string[]): Graph<string> {
    const graph: Graph<string> = new Graph(/* directed= */ false);
    for (const line of input) {
        const [from, unparsedToList] = line.split('-');
        const toList = unparsedToList.split(',');

        const fromNode = new Node(from, /* value= */'');
        for (const item of toList) {
            const toNode = new Node(item, /* value= */'');
            const edge = new Edge(fromNode, toNode);
            graph.addEdge(edge);
        }
    }

    return graph;
}

function part1(graph: Graph<string>): string | undefined {
    interface Step {
        node: Node<string>,
        distance: number
    };
    // "Center" of the square graph is basically a circle. The center will have the shortest max distance to
    // its farthest node.
    let minDistance = Number.MAX_SAFE_INTEGER;
    let minNode: Node<string> | undefined;
    for (const [nodeId, node] of graph.nodes) {
        const seen: Map<string, number> = new Map();
        const queue: Queue<Step> = new Queue();
        queue.enqueue({ node, distance: 0 });

        while (!queue.isEmpty()) {
            const step = queue.dequeue();
            if (!step) {
                continue;
            }
            const { node, distance } = step;
            if (seen.has(node.id)) {
                continue;
            }
            seen.set(node.id, distance);

            const neighbors = graph.getNeighbors(node);
            for (const neighbor of neighbors) {
                queue.enqueue({
                    node: neighbor,
                    distance: distance + 1
                });
            }
        }
        const longestPathFromNode = Math.max(...seen.values());
        if (longestPathFromNode < minDistance) {
            minDistance = longestPathFromNode;
            minNode = node;
        }
    }

    return minNode?.id;
}

function part2(graph: Graph<string>): Vec2 | undefined {
    const nodeIdToPoint: Record<string, Vec2> = {
        '1': new Vec2(47, 30),
        '2': new Vec2(29, 59),
        '3': new Vec2(56, 35),
    }

    // We can:
    //   - Find the manhattan distance from each point to 2026
    //   - Pick the smallest distance
    //   - Put each point possible that is within that distance and feed it into all other distance equations
    //   - Return when all three equations are satisfied
    interface Step {
        node: Node<string>,
        distance: number
    };
    interface ManhattanEquation {
        distance: number,
        point: Vec2,
    }
    const nodes = [graph.nodes.get('1')!, graph.nodes.get('2')!, graph.nodes.get('3')!];
    const results: ManhattanEquation[] = [];
    for (const node of nodes) {
        // Find the shortest distance from each node to "2026".
        const queue: Queue<Step> = new Queue();
        const seen: Set<string> = new Set();
        queue.enqueue({
            node,
            distance: 0
        });

        while(!queue.isEmpty()) {
            const step = queue.dequeue();
            if (!step) {
                continue;
            }
            const { node: nodeStep , distance } = step;
            if (nodeStep.id === '2026') {
                results.push({
                    point: nodeIdToPoint[node.id]!,
                    distance
                })
                break;
            }
            if (seen.has(nodeStep.id)) {
                continue;
            }
            seen.add(nodeStep.id);
            const neighbors = graph.getNeighbors(nodeStep);
            for (const neighbor of neighbors) {
                queue.enqueue({
                    node: neighbor,
                    distance: distance + 1
                });
            }
        }
    }

    // Manhattan distance equation: f(A, B) = Math.abs(A.x - B.x) + Math.abs(A.y - B.y);
    // If we know A and f(A, B), we can bound the possible points that B must B.
    // Consider, A = (2, 3) and f(A, B) = 10.
    // 10 = Math.abs(2 - B.x) + Math.abs(3 - B.y)
    // In the extremes, x and y don't move. Therefore, the range with which X and Y can live are
    //     (-8 <= x <= 8), (-7 <= y <= 7)
    // To solve, we can pick the point with the smallest manhattan distance and check all possibilities.
    results.sort((a, b) => a.distance - b.distance);
    const { distance, point } = results[0];
    const pointsToCheck = point.neighborsWithinAtLeastManhattanDistance(distance, /* radiusOnly= */ true);
    const resultsToCheck = results.slice(1);
    for (const p of pointsToCheck) {
        let found = true;
        for (const result of resultsToCheck) {
            const { distance: d, point: pT } = result;
            if (pT.manhattanDistanceTo(p) !== d) {
                found = false;
                break;
            }
        }
        if (found) {
            // Why are there multiple (10) results here?
            console.log(p);
        }
    }
    return undefined;
}

const graph = buildGraph(input);
console.log('Part 1:', part1(graph));
console.log('Part 2:', part2(graph));