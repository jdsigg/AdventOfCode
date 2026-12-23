import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Fraction } from './fraction.ts';

describe('Fraction', () => {
    describe('constructor', () => {
        it('accepts numbers, bigints, and default denominator', () => {
            const fromNumbers = new Fraction(3, 4);
            assert.equal(fromNumbers.numerator, 3n);
            assert.equal(fromNumbers.denominator, 4n);

            const fromBigInts = new Fraction(10n ** 25n, 3n);
            assert.equal(fromBigInts.numerator, 10n ** 25n);
            assert.equal(fromBigInts.denominator, 3n);

            const whole = new Fraction(7);
            assert.equal(whole.numerator, 7n);
            assert.equal(whole.denominator, 1n);
        });

        it('normalizes negative signs onto the numerator', () => {
            const negDen = new Fraction(3, -4);
            assert.equal(negDen.numerator, -3n);
            assert.equal(negDen.denominator, 4n);

            const bothNeg = new Fraction(-3, -4);
            assert.equal(bothNeg.numerator, 3n);
            assert.equal(bothNeg.denominator, 4n);

            const negNum = new Fraction(-3, 4);
            assert.equal(negNum.numerator, -3n);
            assert.equal(negNum.denominator, 4n);
        });

        it('normalizes zero numerator to 0n / 1n regardless of denominator sign', () => {
            const posZero = new Fraction(0, 5);
            assert.equal(posZero.numerator, 0n);
            assert.equal(posZero.denominator, 1n);

            const negZero = new Fraction(0, -5);
            assert.equal(negZero.numerator, 0n);
            assert.equal(negZero.denominator, 1n);
        });

        it('does not eagerly reduce in the constructor', () => {
            const unreduced = new Fraction(4, 8);
            assert.equal(unreduced.numerator, 4n);
            assert.equal(unreduced.denominator, 8n);
        });

        it('throws RangeError on zero denominator or invalid number inputs', () => {
            assert.throws(() => new Fraction(1, 0), RangeError);
            assert.throws(() => new Fraction(0, 0), RangeError);
            assert.throws(() => new Fraction(1.5, 2), RangeError);
            assert.throws(() => new Fraction(2, 0.25), RangeError);
            assert.throws(() => new Fraction(NaN, 1), RangeError);
            assert.throws(() => new Fraction(Infinity, 1), RangeError);
            assert.throws(() => new Fraction(Number.MAX_SAFE_INTEGER + 1, 1), RangeError);
        });
    });

    describe('arithmetic', () => {
        it('adds fractions', () => {
            const sum = new Fraction(1, 2).add(new Fraction(1, 3));
            assert.equal(sum.numerator, 5n);
            assert.equal(sum.denominator, 6n);

            const cancelToZero = new Fraction(2, 3).add(new Fraction(-2, 3));
            assert.equal(cancelToZero.numerator, 0n);
            assert.equal(cancelToZero.denominator, 1n);
        });

        it('subtracts fractions', () => {
            const diff = new Fraction(1, 4).subtract(new Fraction(2, 3));
            assert.equal(diff.numerator, -5n);
            assert.equal(diff.denominator, 12n);
        });

        it('multiplies fractions', () => {
            const prod = new Fraction(-2, 3).multiply(new Fraction(-3, 5));
            assert.equal(prod.equals(new Fraction(2, 5)), true);
            assert.equal(prod.denominator > 0n, true);

            const byZero = new Fraction(5, 7).multiply(new Fraction(0));
            assert.equal(byZero.numerator, 0n);
            assert.equal(byZero.denominator, 1n);
        });

        it('divides fractions and normalizes negative divisors', () => {
            const quot = new Fraction(1, 2).divide(new Fraction(-3, 4));
            assert.equal(quot.numerator, -4n);
            assert.equal(quot.denominator, 6n);
            assert.equal(quot.equals(new Fraction(-2, 3)), true);
        });

        it('throws RangeError when dividing by zero', () => {
            assert.throws(() => new Fraction(1, 2).divide(new Fraction(0)), RangeError);
        });
    });

    describe('reduce', () => {
        it('reduces positive and negative fractions to lowest terms', () => {
            const pos = new Fraction(12, 18).reduce();
            assert.equal(pos.numerator, 2n);
            assert.equal(pos.denominator, 3n);

            const neg = new Fraction(-12, 18).reduce();
            assert.equal(neg.numerator, -2n);
            assert.equal(neg.denominator, 3n);
        });

        it('returns the same instance when already reduced', () => {
            const irreducible = new Fraction(3, 7);
            assert.equal(irreducible.reduce(), irreducible);

            const whole = new Fraction(5, 1);
            assert.equal(whole.reduce(), whole);

            const zero = new Fraction(0, 9);
            assert.equal(zero.reduce(), zero);
        });
    });

    describe('equals', () => {
        it('treats equivalent unreduced and reduced fractions as equal', () => {
            assert.equal(new Fraction(1, 2).equals(new Fraction(2, 4)), true);
            assert.equal(new Fraction(-1, 2).equals(new Fraction(2, -4)), true);
            assert.equal(new Fraction(0, 3).equals(new Fraction(0, -9)), true);
        });

        it('returns false for non-equal fractions', () => {
            assert.equal(new Fraction(1, 2).equals(new Fraction(-1, 2)), false);
            assert.equal(new Fraction(1, 2).equals(new Fraction(1, 3)), false);
        });

        it('identifies zero fractions', () => {
            assert.equal(new Fraction(0, 1).isZero(), true);
            assert.equal(new Fraction(-0, 1).isZero(), true);
            assert.equal(new Fraction(0, -1).isZero(), true);
            assert.equal(new Fraction(-0, -1).isZero(), true);
            assert.equal(new Fraction(1, 2).isZero(), false);
        });
    });
});