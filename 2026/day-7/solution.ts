import fs from 'node:fs';
import { Fraction } from '../../common/math/fraction/fraction.ts';
import { rref, type RrefResult } from '../../common/math/linalg/matrices.ts';

/**
 * A single equation.
 * 
 * `variables` are parsed left to right.
 * 
 * `rhsX` and `rhsY` are "right-hand side" values for the augmented matrix fed into the Gauss-Jordan RREF alg.
 * 
 * Therefore, a single `Equation` really represents:
 *   - variables[0] + variables[1] + ... variables[n-1] = rhsX
 *   - variables[0] + variables[1] + ... variables[n-1] = rhsY
 */
interface Equation {
    variables: { variable: string, coeff: number }[],
    rhsX: number,
    rhsY: number,
};

/**
 * Equations parsed from input.
 * 
 * `variableToIndex` values are the first time the variable key has been seen compared
 * to other variables in parsing.
 * 
 * RREF shouldn't care - numbering indices consistently is all that matters.
 */
interface ParsedEquations {
    equations: Equation[],
    variableToIndex: Map<string, number>
};

/**
 * Assigns a variable an index.
 * 
 * Used for RREF prep / lookup.
 */
function registerVariable(variable: string, variableToIndex: Map<string, number>): void {
    if (!variableToIndex.has(variable)) {
        variableToIndex.set(variable, variableToIndex.size);
    }
}

function parseInput(input: string[]): ParsedEquations {
    // The input is a system of linear equations.
    // For lines like "A is at X,Y", this is two equations: Ax = X, Ay = Y
    // For lines like "A is X,Y from B", this is two equations: Ax = Bx + X (or, Ax - Bx = X). For Y, and Ay - By = Y
    // For lines like "A is between B and C", this is two equations: Ax = (Bx + Cx) / 2 (or, 2Ax - Bx - Cx = 0). For Y, 2Ay - By - Cy = 0.
    // If we can build a coefficients / right-hand side system, we can use a linear solver to find solutions for X = (Xx, Xy).
    const equations: Equation[] = [];
    const variableToIndex: Map<string, number> = new Map();
    for (const line of input) {
        const [id, ...rest] = line.split(" ");
        registerVariable(id, variableToIndex);
        if (rest[1] === "between") {
            // 2Ax - Bx - Cx = 0, 2Ay - By - Cy = 0
            const [_is, _between, left, _and, right] = rest;
            registerVariable(left, variableToIndex);
            registerVariable(right, variableToIndex);
            equations.push({
                variables: [
                    { variable: id, coeff: 2 },
                    { variable: left, coeff: -1 },
                    { variable: right, coeff: -1 }
                ],
                rhsX: 0,
                rhsY: 0,
            });
        } else if (rest[2] === "from") {
            // Ax - Bx = X, Ay - By = Y
            const [_is, delta, _from, p] = rest;
            const [x, y] = delta.split(',').map(Number);
            registerVariable(p, variableToIndex);
            equations.push({
                variables: [
                    { variable: id, coeff: 1 },
                    { variable: p, coeff: -1 }
                ],
                rhsX: x,
                rhsY: y,
            });
        } else {
            // Ax = X, Ay = Y
            const [_is, _at, p] = rest;
            const [x, y] = p.split(",").map(Number);
            equations.push({
                variables: [{ variable: id, coeff: 1 }],
                rhsX: x,
                rhsY: y
            });
        }
    }
    return { equations, variableToIndex };
}

/**
 * RREF results for X and Y.`
 */
interface SystemSolutions {
    xSolution: RrefResult,
    ySolution: RrefResult,
};

/**
 * Solves the system of equations from input.
 * 
 * This is just RREF setup.
 */
function solveSystem({ equations, variableToIndex }: ParsedEquations): SystemSolutions {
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
    const xSolution = rref(coeffs, rhsX);
    const ySolution = rref(coeffs, rhsY);
    return { xSolution, ySolution };
}

/**
 * Find the `rhs` value for the first row in `coefficients` that is all zeros with a 1 at `col=index`.
 */
function lookupVar({ coefficients, rhs }: RrefResult, index: number): Fraction | undefined {
    const one = new Fraction(1);
    for (let i = 0; i < coefficients.length; i++) {
        const prefix = coefficients[i].slice(0, index);
        if (prefix.every(x => x.isZero()) && coefficients[i][index].equals(one)) {
            return rhs[i];
        }
    }
    return undefined;
}

/**
 * Lookup a `variable` in `solution`.
 */
function lookupResult(parsedEquations: ParsedEquations, solution: SystemSolutions, variable: string): string {
    // RREF produces left-padded 0 coefficients, stopping at 1 - assume the system is valid.
    const varIndex = parsedEquations.variableToIndex.get(variable)!;
    const x = lookupVar(solution.xSolution, varIndex);
    const y = lookupVar(solution.ySolution, varIndex);
    // rref should reduce these fractions to n/1 if the system is valid.
    return `${x?.numerator},${y?.numerator}`;
}

const input = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');
const parsedEquations = parseInput(input);
const solvedSystem = solveSystem(parsedEquations);

console.log('Part 1: ', lookupResult(parsedEquations, solvedSystem, "SHOVEL"));
console.log('Part 2: ', lookupResult(parsedEquations, solvedSystem, "X"));