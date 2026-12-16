import fs from 'node:fs';
import { Edge, Graph, Node } from '../../common/structures/graph.ts';
import { Vec2 } from '../../common/structures/vector.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');

function buildGraph(input: string[]): Graph<Vec2> {
    const graph: Graph<Vec2> = new Graph(/* directed= */ false);
    const nodesById = new Map<string, Node<Vec2>>();
    const getOrCreateNode = (id: string): Node<Vec2> => {
        let node = nodesById.get(id);
        if (!node) {
            node = new Node(id, Vec2.ORIGIN.copy());
            nodesById.set(id, node);
            graph.addNode(node);
        }
        return node;
    };

    for (const line of input) {
        const [from, unparsedToList] = line.split('-');
        const fromNode = getOrCreateNode(from);

        for (const item of unparsedToList.split(',')) {
            const toNode = getOrCreateNode(item);
            graph.addEdge(new Edge(fromNode, toNode));
        }
    }

    // Start at any corner and assign it (0, 0).
    let corner: Node<Vec2> = [...graph.nodes.values()].find(
        node => graph.getNeighbors(node).length === 2
    )!;
    let currValue: Vec2 = Vec2.ORIGIN.copy();
    const gridWidth = Math.sqrt(graph.nodes.size);
    const processedNodeIds = new Set<string>();
    for (let i = 0; i < gridWidth; i++) {
        // Assign coordinate to the bottom of the current column
        corner.value = currValue.copy();
        currValue.add(new Vec2(0, 1));
        processedNodeIds.add(corner.id);

        const cornerNeighbors = graph.getNeighbors(corner)
            .filter(n => !processedNodeIds.has(n.id))
            .map(node => ({
                node,
                neighbors: graph.getNeighbors(node).length
            }));

        let up: Node<Vec2>;
        let right: Node<Vec2> | undefined;

        // Messy, but it works.
        if (i === 0) {
            up = cornerNeighbors[0].node;
            right = cornerNeighbors[1].node;
        } else if (i < gridWidth - 2) {
            up = cornerNeighbors.find(p => p.neighbors === 4)!.node;
            right = cornerNeighbors.find(p => p.neighbors === 3)!.node;
        } else if (i < gridWidth - 1) {
            up = cornerNeighbors.find(p => p.neighbors === 4)!.node;
            right = cornerNeighbors.find(p => p.neighbors === 2)!.node;
        } else {
            up = cornerNeighbors[0].node;
        }

        // Walk up the current column
        for (let j = 0; j < gridWidth - 1; j++) {
            up.value = currValue.copy();
            currValue.add(new Vec2(0, 1));
            processedNodeIds.add(up.id);

            const upNeighbors = graph.getNeighbors(up).filter(n => !processedNodeIds.has(n.id));
            if (i === 0) {
                upNeighbors.sort(
                    (a, b) => graph.getNeighbors(a).length - graph.getNeighbors(b).length
                );
            } else {
                upNeighbors.sort((a, b) => {
                    const aProcessed = graph.getNeighbors(a).filter(n => processedNodeIds.has(n.id)).length;
                    const bProcessed = graph.getNeighbors(b).filter(n => processedNodeIds.has(n.id)).length;
                    return bProcessed - aProcessed;
                });
            }

            up = upNeighbors[0];
        }

        if (right) {
            currValue = corner.value.copy().add(new Vec2(1, 0));
            corner = right;
        }
    }

    return graph;
}

function part1(graph: Graph<Vec2>): Node<Vec2> | undefined {
    const graphWidth = Math.sqrt(graph.nodes.size);
    const center = (graphWidth - 1) / 2;
    const centerVec = new Vec2(center, center);
    for (const node of graph.nodes.values()) {
        if (node.value.equals(centerVec)) {
            return node;
        }
    }
    return undefined;
}

function part2(graph: Graph<Vec2>): Vec2 | undefined {
    // We have arbitrarily selected a corner as (0, 0). If we were to translate the nodes of the square around the X, Y plane,
    // that (0, 0) ends up at a random (X, Y). However, that could actually be any of:
    //  - (X, Y)
    //  - (X, -Y)
    //  - (-X, Y)
    //  - (-X, -Y)
    //  - (Y, X)
    //  - (Y, -X)
    //  - (-Y, X)
    //  - (-Y, -X)
    // Three of our coordinates are fixed (1, 2, 3 at [47, 30], [29, 59], and [56, 35], respectively)
    // So, if we can assume one of these, compute the translation vector for each of the 8 translations, there should be one case where that
    // translation vector works for all three points. In that case, apply the translation vector to 2026 for the answer.
    const p1 = graph.nodes.get('1')!.value;
    const p2 = graph.nodes.get('2')!.value;
    const p3 = graph.nodes.get('3')!.value;
    const targetNode = graph.nodes.get('2026')!.value;

    const fixed1 = new Vec2(47, 30);
    const fixed2 = new Vec2(29, 59);
    const fixed3 = new Vec2(56, 35);

    for (let i = 0; i < 8; i++) {
        const swap = (i & 4) !== 0;
        const negX = (i & 2) !== 0;
        const negY = (i & 1) !== 0;

        const transform = (v: Vec2): Vec2 => {
            const x = negX ? -v.x : v.x;
            const y = negY ? -v.y : v.y;
            return swap ? new Vec2(y, x) : new Vec2(x, y);
        };

        const t1 = transform(p1);
        const translation = new Vec2(fixed1.x - t1.x, fixed1.y - t1.y);

        const t2 = transform(p2).add(translation);
        const t3 = transform(p3).add(translation);

        if (t2.equals(fixed2) && t3.equals(fixed3)) {
            return transform(targetNode).add(translation);
        }
    }

    return undefined;
}

const graph = buildGraph(input);

console.log('Part 1:', part1(graph));
console.log('Part 2:', part2(graph));