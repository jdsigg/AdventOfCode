import { Fraction } from "../fraction/fraction.ts";

export interface RrefResult {
    coefficients: Fraction[][],
    rhs: Fraction[]
};

/**
 * Returns reduced-row echelon form for a set of coeefficients and right-hand side answers.
 * 
 * Gauss-Jordan algorithm. Does not modify params in place.
 */
export function rref(coefficients: Fraction[][], rightHandSide: Fraction[]): RrefResult {
    const coeffs = coefficients.map(row => row.map(c => c.copy()));
    const rhs = rightHandSide.map(c => c.copy());
    const numRows = coeffs.length;
    if (numRows === 0) {
        return { coefficients: [], rhs: [] };
    }
    const numCols = coeffs[0].length;

    let pivotRow = 0;
    for (let col = 0; pivotRow < numRows && col < numCols; col++) {
        // Try to see if there is a col that isn't zero.
        let swapRow = -1;
        for (let r = pivotRow; r < numRows; r++) {
            if (!coeffs[r][col].isZero()) {
                swapRow = r;
                break;
            }
        }
        // All zeros found - do nothing.
        if (swapRow === -1) {
            continue;
        }

        // Potentially swap rows.
        if (swapRow !== pivotRow) {
            [coeffs[pivotRow], coeffs[swapRow]] = [coeffs[swapRow], coeffs[pivotRow]];
            [rhs[pivotRow], rhs[swapRow]] = [rhs[swapRow], rhs[pivotRow]];
        }

        // Normalize the pivot row so the leading entry is 1.
        const pivot = coeffs[pivotRow][col];
        for (let j = col; j < numCols; j++) {
            coeffs[pivotRow][j] = coeffs[pivotRow][j].divide(pivot);
        }
        rhs[pivotRow] = rhs[pivotRow].divide(pivot);

        // Clear everything above and below the pivot (which is now 1).
        for (let i = 0; i < numRows; i++) {
            if (i === pivotRow || coeffs[i][col].isZero()) {
                continue;
            }

            const factor = coeffs[i][col];
            for (let j = col; j < numCols; j++) {
                coeffs[i][j] = coeffs[i][j].subtract(factor.multiply(coeffs[pivotRow][j])).reduce();
            }
            rhs[i] = rhs[i].subtract(factor.multiply(rhs[pivotRow])).reduce();
        }
        pivotRow++;
    }

    return { coefficients: coeffs, rhs };
}