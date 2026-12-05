import fs from 'node:fs';

const input = fs.readFileSync('./input.txt', 'utf-8').split("\n");

type OpName = 'AND' | 'OR' | 'LSHIFT' | 'RSHIFT' | 'NOT' | 'PASS';
type WireArg = string | number | null;

interface Gate {
    lArg: WireArg;
    op: OpName;
    rArg: WireArg;
}

const OP_MAP: Readonly<Record<OpName, (a: number, b: number) => number>> = Object.freeze({
    AND: (a, b) => a & b,
    OR: (a, b) => a | b,
    LSHIFT: (a, b) => a << b,
    RSHIFT: (a, b) => a >> b,
    NOT: (_, b) => ~b,
    PASS: (_, b) => b
});

function tryToParseStringAsNumber(str: string | null): WireArg {
    if (str === null) {
        return null;
    }
    const num = parseInt(str);
    return Number.isNaN(num) ? str : num;
}

function buildGraph(input: string[]): Record<string, Gate> {
    const graph: Record<string, Gate> = {};
    for (const line of input) {
        const [left, right] = line.split(' -> ');
        const leftParts: (string | null)[] = left.split(' ');
        if (leftParts[0] === "NOT") {
            leftParts.unshift(null);
        } else if (leftParts.length === 1) {
            leftParts.unshift(null, "PASS");
        }
        const [lArg, op, rArg] = leftParts.map(tryToParseStringAsNumber);
        graph[right] = { lArg, op: op as OpName, rArg };
    }
    return graph;
}

function solve(graph: Record<string, Gate>): number {
    const cache: Record<string, number> = {};
    function process(node: string): number {
        if (node in cache) {
            return cache[node];
        }
        const { lArg, op, rArg } = graph[node];
        const left = typeof lArg === 'string' ? process(lArg) : (lArg ?? 0);
        const right = typeof rArg === 'string' ? process(rArg) : (rArg ?? 0);

        // We're bounded to [0, 65535]
        const result = OP_MAP[op](left, right) % 65536;
        cache[node] = result;
        return result;
    }
    return process('a');
}

const graph = buildGraph(input);

const part1 = solve(graph);
graph['b'] = { lArg: null, op: "PASS", rArg: part1 };
const part2 = solve(graph);

console.log("Part 1:", part1);
console.log("Part 2:", part2);
