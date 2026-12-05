import fs from 'node:fs';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').split('\n');

function solve(input: string[]): number {
    let instructionCount = 0;
    for (const barcode of input) {
        // Disregard what the actual instruction is. We only care about instruction length.
        // Try to deduce the length by bucketing the barcode into an 'N' length instruction.
        for (let N = 1; N <= barcode.length; N++) {
            const buckets = Array.from({ length: N }, () => new Set<string>());
            for (let i = 0; i < barcode.length; i++) {
                // '?' doesn't matter since it can be whatever is needed for the instruction.
                if (barcode[i] !== '?') {
                    buckets[i % N].add(barcode[i]);
                }
            }
            // Multiple portions of the barcode can't be generated from one instruction.
            // Therefore, the instruction must be longer.
            if (buckets.some(s => s.size > 1)) {
                continue;
            }
            // First time we hit this, N is the smallest it can be.
            instructionCount += N;
            break;
        }
    }
    return instructionCount;
}

console.log("Part 1:", solve(input));
console.log("Part 2:", solve([input.join('')]));
