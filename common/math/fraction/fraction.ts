function abs(n: bigint): bigint {
    return n < 0n ? -n : n;
}

function gcd(a: bigint, b: bigint): bigint {
    a = abs(a);
    b = abs(b);
    while (b !== 0n) {
        [a, b] = [b, a % b];
    }
    return a;
}

function toBigInt(value: bigint | number): bigint {
    if (typeof value === 'bigint') {
        return value;
    }
    if (!Number.isSafeInteger(value)) {
        throw new RangeError('Number inputs must be safe integers; pass a bigint for larger values.');
    }
    return BigInt(value);
}

/**
 * Converts an array of whole numbers into fractions.
 * 
 * Will fail if the numbers aren't whole numbers (or safe JS integers).
 */
export function asFractionArray(a: number[]): Fraction[] {
    return a.map(n => new Fraction(n));
}

/**
 * Utility class for fractions.
 *
 * If negative, the numerator always stores the "-1".
 */
export class Fraction {
    readonly numerator: bigint;
    readonly denominator: bigint;

    constructor(numerator: bigint | number, denominator: bigint | number = 1n) {
        const num = toBigInt(numerator);
        const den = toBigInt(denominator);

        if (den === 0n) {
            throw new RangeError('Denominator cannot be zero.');
        }

        if (num === 0n) {
            this.numerator = 0n;
            this.denominator = 1n;
            return;
        }

        if (den < 0n) {
            this.numerator = -num;
            this.denominator = -den;
        } else {
            this.numerator = num;
            this.denominator = den;
        }
    }

    /**
     * Returns `this + other` as a new Fraction.
     */
    add(other: Fraction): Fraction {
        return new Fraction(
            this.numerator * other.denominator + other.numerator * this.denominator,
            this.denominator * other.denominator,
        );
    }

    /**
     * Returns `this - other` as a new Fraction.
     */
    subtract(other: Fraction): Fraction {
        return new Fraction(
            this.numerator * other.denominator - other.numerator * this.denominator,
            this.denominator * other.denominator,
        );
    }

    /**
     * Returns `this * other` as a new Fraction.
     */
    multiply(other: Fraction): Fraction {
        return new Fraction(
            this.numerator * other.numerator,
            this.denominator * other.denominator,
        );
    }

    /**
     * Returns `this / other` as a new Fraction.
     */
    divide(other: Fraction): Fraction {
        if (other.numerator === 0n) {
            throw new RangeError('Cannot divide by zero.');
        }
        return new Fraction(
            this.numerator * other.denominator,
            this.denominator * other.numerator,
        );
    }

    /**
     * Returns an equivalent Fraction reduced to lowest terms.
     */
    reduce(): Fraction {
        if (this.denominator === 1n) {
            return this;
        }
        const divisor = gcd(this.numerator, this.denominator);
        if (divisor === 1n) {
            return this;
        }
        return new Fraction(this.numerator / divisor, this.denominator / divisor);
    }

    equals(other: Fraction): boolean {
        return this.numerator * other.denominator === other.numerator * this.denominator;
    }

    copy(): Fraction {
        return new Fraction(this.numerator, this.denominator);
    }

    isZero(): boolean {
        return this.numerator === 0n;
    }
}