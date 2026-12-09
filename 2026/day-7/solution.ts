import fs from 'node:fs';
import { Vec2 } from '../../common/structures/vector.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');

interface BaseInstruction {
    id: string,
    type: string,
};

interface PointInstruction extends BaseInstruction {
    type: 'point',
    point: Vec2,
};

interface DeltaInstruction extends BaseInstruction {
    type: 'delta',
    delta: Vec2,
    dependentId: string,
};

interface BetweenInstruction extends BaseInstruction {
    type: 'between',
    left: string,
    right: string,
};

type Instruction = BetweenInstruction | DeltaInstruction | PointInstruction;

function parseInstructions(input: string[]): Instruction[] {
    const instructions: Instruction[] = [];
    for (const line of input) {
        if (line.includes("between")) {
            const [id, is, between, left, and, right] = line.split(" ");
            const instruction: BetweenInstruction = {
                id,
                type: 'between',
                left,
                right,
            };
            instructions.push(instruction);
        } else if (line.includes("from")) {
            const [id, is, delta, from, p] = line.split(" ");
            const [x, y] = delta.split(',').map(Number);
            const instruction: DeltaInstruction = {
                id,
                type: 'delta',
                delta: new Vec2(x, y),
                dependentId: p
            };
            instructions.push(instruction);
        } else {
            const [id, is, at, p] = line.split(" ");
            const [x, y] = p.split(",").map(Number);
            const instruction: PointInstruction = {
                id,
                type: 'point',
                point: new Vec2(x, y)
            };
            instructions.push(instruction);
        }
    }
    return instructions;
}

function part1(instructions: Instruction[]): Vec2 {
    const instructionsById: Map<string, Instruction> = new Map();
    for (const instruction of instructions) {
        instructionsById.set(instruction.id, instruction);
    }

    function dfs(id: string): Vec2 {
        const instruction = instructionsById.get(id);
        if (!instruction) {
            return Vec2.ORIGIN.copy();
        }
        switch(instruction.type) {
            case 'point':
                return instruction.point.copy();
            case 'delta':
                return instruction.delta.copy().add(dfs(instruction.dependentId));
            case 'between':
                const left = dfs(instruction.left);
                const right = dfs(instruction.right);
                const sum = left.copy().add(right);
                return sum.copy().scale(.5);
        }
    }
    return dfs('SHOVEL');
}

function part2(instructions: Instruction[]): Vec2 {
    // TODO more analysis needed... I think the subgraphs are disjoint because we are getting 0...
    const instructionsById: Map<string, Instruction> = new Map();
    for (const instruction of instructions) {
        instructionsById.set(instruction.id, instruction);
    }

    function dfs(id: string): Vec2 {
        const instruction = instructionsById.get(id);
        if (!instruction) {
            return Vec2.ORIGIN.copy();
        }
        switch(instruction.type) {
            case 'point':
                return instruction.point.copy();
            case 'delta':
                return instruction.delta.copy().add(dfs(instruction.dependentId));
            case 'between':
                const left = dfs(instruction.left);
                const right = dfs(instruction.right);
                const sum = left.copy().add(right);
                return sum.copy().scale(.5);
        }
    }
    return dfs('X');
}

const instructions: Instruction[] = parseInstructions(input);

console.log('Part 1:', part1(instructions));
console.log('Part 2:', part2(instructions));
