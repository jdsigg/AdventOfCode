import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Fraction, asFractionArray } from '../fraction/fraction.ts';
import { rref } from './matrices.ts';

function checkCoefficients(a: Fraction[][], b: Fraction[][]) {
    assert.equal(a.length,  b.length);
    for (let i = 0; i < a.length; i++) {
        assert.equal(a[i].length, b[i].length);
            for (let j = 0; j < a[i].length; j++) {
                assert.ok(a[i][j].equals(b[i][j]));
            }
        }
}

function checkRhs(a: Fraction[], b: Fraction[]) {
    assert.equal(a.length,  b.length);
    for (let i = 0; i < a.length; i++) {
        assert.ok(a[i].equals(b[i]));
    }
}

describe('rref', () => {
    it('solves standard whole number system', () => {
        const a = [
            [0, 2, -3],
            [2, -4, 2],
            [-3, 5, -1]
        ].map(asFractionArray);
        const b = asFractionArray([-8, 16, -19]);

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1]
        ].map(asFractionArray);
        const expectedRhs = asFractionArray([4, -1, 2]);
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });

    it('solves fractional system', () => {
        const a = [
            [new Fraction(1, 2), new Fraction(1, 3)],
            [new Fraction(1, 4), new Fraction(-1, 6)]
        ];
        const b = [new Fraction(5, 6), new Fraction(1, 12)];

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [
            [new Fraction(1), new Fraction(0)],
            [new Fraction(0), new Fraction(1)]
        ];
        const expectedRhs = [new Fraction(1), new Fraction(1)];
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
    it('solves over-determined system', () => {
        const a = [
            [1, 1],
            [2, -1],
            [3, 0],
            [4, 1]
        ].map(asFractionArray);
        const b = asFractionArray([5, 1, 6, 11]);

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [
            [1, 0],
            [0, 1],
            [0, 0],
            [0, 0],
        ].map(asFractionArray);
        const expectedRhs = asFractionArray([2, 3, 0, 0]);
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
    it('best-effort solves free variable system', () => {
        const a = [
            [2, 4, -2, 6],
            [0, 0, 3, -6],
            [0, 0, 0, 0]
        ].map(asFractionArray);
        const b = asFractionArray([8, 9, 0]);

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [
            [1, 2, 0, 1],
            [0, 0, 1, -2],
            [0, 0, 0, 0]
        ].map(asFractionArray);
        const expectedRhs = asFractionArray([7, 3, 0]);
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
    it('does not crash for inconsistent system', () => {
        const a = [
            [1, 2],
            [2, 4],
        ].map(asFractionArray);
        const b = asFractionArray([3, 7]);

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [
            [1, 2],
            [0, 0],
        ].map(asFractionArray);
        const expectedRhs = asFractionArray([3, 1]);
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
    it('solves an all-zero system', () => {
        const a = [
            [0, 0],
            [0, 0],
        ].map(asFractionArray);
        const b = asFractionArray([0, 0]);

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [
            [0, 0],
            [0, 0],
        ].map(asFractionArray);
        const expectedRhs = asFractionArray([0, 0]);
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
    it('solves empty system', () => {
        const a: Fraction[][] = [];
        const b: Fraction[] = [];

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients: Fraction[][] = [];
        const expectedRhs: Fraction[] = [];
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
    it('solves single-variable system', () => {
        const a = [[1]].map(asFractionArray);
        const b = asFractionArray([2]);

        const { coefficients, rhs } = rref(a, b);

        const expectedCoefficients = [[1]].map(asFractionArray);
        const expectedRhs = asFractionArray([2]);
        checkCoefficients(expectedCoefficients, coefficients);
        checkRhs(expectedRhs, rhs);
    });
});