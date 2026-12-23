import fs from 'node:fs';
import { Vec2 } from '../../common/structures/vector.ts';
import { Fraction } from '../../common/math/fraction/fraction.ts';
import { rref } from '../../common/math/linalg/matrices.ts';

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

function part1(instructions: Instruction[]): string {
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
    return dfs('SHOVEL').encode();
}

interface Equation {
    variables: {variable: string, coeff: number}[],
    rhsX: number,
    rhsY: number,
};

/**
 * Bumps index up a value if `variable` hasn't already been associated with an index.
 */
function getNextIndex(variable: string, seen: Map<string, number>, index: number): number {
    if (seen.has(variable)) {
        return index;
    }
    seen.set(variable, index);
    return index + 1;
}

function part2(instructions: Instruction[]): string {
    // The input is a system of linear equations.
    // For lines like "A is at X,Y", this is two equations: Ax = X, Ay = Y
    // For lines like "A is X,Y from B", this is two equations: Ax = Bx + X (or, Ax - Bx = X). For Y, and Ay - By = Y
    // For lines like "A is between B and C", this is two equations: Ax = (Bx + Cx) / 2 (or, 2Ax - Bx - Cx = 0). For Y, 2Ay - By - Cy = 0.

    // If we can build a coefficients / right-hand side system, we can use a linear solver to find solutions for X = (Xx, Xy).
    const variableToIndex: Map<string, number> = new Map();
    const equations: Equation[] = [];
    let index = 0;
    for (const instruction of instructions) {
        // In each equation, `id` is always "A"
        const { id } = instruction;
        index = getNextIndex(id, variableToIndex, index);
        switch(instruction.type) {
            case 'between':
                // 2Ax - Bx - Cx = 0, 2Ay - By - Cy = 0
                index = getNextIndex(instruction.left, variableToIndex, index);
                index = getNextIndex(instruction.right, variableToIndex, index);
                equations.push({
                    variables: [
                        {variable: id, coeff: 2},
                        {variable: instruction.left, coeff: -1},
                        {variable: instruction.right, coeff: -1}
                    ],
                    rhsX: 0,
                    rhsY: 0,
                })
                break;
            case 'delta':
                // Ax - Bx = X, Ay - By = Y
                index = getNextIndex(instruction.dependentId, variableToIndex, index);
                equations.push({
                    variables: [
                        { variable: id, coeff: 1 },
                        { variable: instruction.dependentId, coeff: -1 }
                    ],
                    rhsX: instruction.delta.x,
                    rhsY: instruction.delta.y,
                });
                break;
            case 'point':
                // Ax = X, Ay = Y
                equations.push({
                    variables: [ { variable: id, coeff: 1} ],
                    rhsX: instruction.point.x,
                    rhsY: instruction.point.y
                });
                break;
        }
    }
    // Transform equations into coefficients and RHS.
    // We are running rref twice for the same coeffs, but different RHS (X and Y).
    const coeffs: Fraction[][] = [];
    const rhsX: Fraction[] = [];
    const rhsY: Fraction[] = [];
    for (const { variables, rhsX: x, rhsY: y } of equations) {
        rhsX.push(new Fraction(x));
        rhsY.push(new Fraction(y));
        const coeffArr = Array.from({ length: variableToIndex.size }, () => new Fraction(0));
        for (const { variable, coeff } of variables) {
            const index = variableToIndex.get(variable)!;
            coeffArr[index] = new Fraction(coeff);
        }
        coeffs.push(coeffArr);
    }
    const { coefficients: xC, rhs: xR } = rref(coeffs, rhsX);
    const { coefficients: yC, rhs: yR } = rref(coeffs, rhsY);
    const xIndex = variableToIndex.get('X')!;
    const one = new Fraction(1);
    // Find the result for X.
    // RREF produces left-padded 0 coefficients, stopping at 1.
    // Assume the system is valid, and find the first '1' corresponding to Xx and Xy.
    let x;
    for (let i = 0; i < xC.length; i++) {
        const prefix = xC[i].slice(0, xIndex);
        if (prefix.every(x => x.isZero()) && xC[i][xIndex].equals(one)) {
            x = xR[i];
            break;
        }
    }
    let y;
    for (let i = 0; i < yC.length; i++) {
        const prefix = yC[i].slice(0, xIndex);
        if (prefix.every(x => x.isZero()) && yC[i][xIndex].equals(one)) {
            y = yR[i];
            break;
        }
    }
    // rref should reduce these fractions to n/1. Otherwise, something's up.
    return `${x?.numerator.toString()},${y?.numerator.toString()}`;
}

const instructions: Instruction[] = parseInstructions(input);

console.log('Part 1:', part1(instructions));
console.log('Part 2:', part2(instructions));