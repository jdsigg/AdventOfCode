import fs from 'node:fs';

interface ParsedInput {
    seed: string,
    start: number,
    length: number
};

function parseInput(input: string[]): ParsedInput {
    const splits = input.map(line => line.split(": ")[1]);
    return {
        seed: splits[0],
        // "Nth" letter in array is actually N - 1.
        start: Number(splits[1]) - 1,
        length: Number(splits[2]),
    };
}

/**
 * Run the password extension algorithm.
 * 
 * @returns The extended password without the seed prefix.
 */
function prepSequence(input: ParsedInput): string[] {
    const password: string[] = [...input.seed];
    let windowLength = 1;
    // 200 is a magic number - trial and error.
    // 100 is too small - gives the right answer for p1, not p2.
    // 200 must provide sufficient padding for my approach to work.
    for (let i = 0; i < 200; i++) {
        const slice = password.slice(i, i + windowLength).reverse();
        password.push(...slice);
        windowLength++;
    }
    return password.slice(input.seed.length);
}

/**
 * Returns the "chunk" that the password's index lies in.
 * 
 * Comes from the quadratic formula. Read more below.
 */
function getChunk(index: number): number {
    return Math.ceil(
        (-1 + Math.sqrt(1 + 8 * index)) / 2
    );
}

/**
 * Returns the number of characters in the password sequence for a given chunk.
 * 
 * "Triangular number formula" - sum of all numbers 1 to n. Read more below.
 */
function lengthUpToChunk(n: number) {
    return n * (n + 1) / 2;
}

function solve(sequenceStart: string[], input: ParsedInput, shift: number = 0) {
    // The password extension algorithm continuously appends "chunks" to the password.
    // The index we start from to create the chunk AND the chunk size increases by 1 per-turn of the algorithm.
    // The appended result is reversed. For example:

    // Seed: abcde
    // Turn 1:
    //      Start: 0, Chunk: [a], New password: abcdea, New password (chunks visualized): abcde[a]
    //                                          ^
    // Turn 2:
    //      Start: 1, Chunk: [c,b], New password: abcdeacb, New password (chunks visualized): abcde[a][cb]
    //                                             ^^
    // Turn 3:
    //      Start: 2, Chunk: [e,d,c], New password: abcdeacbedc, New password (chunks visualized): abcde[a][cb][edc]
    //                                            ^^^

    // This continues forever. If we consider the just the indexes of the added chunks, they are predictable.
    // At the end of the chunk, the chunk number is written (n) for visualization help.
    // [a] ==> [0](1)
    // [c,b] ==> [2, 1](2)
    // [e, d, c] ==> [4, 3, 2](3)

    // The approach - take an index, look up its chunk, find how far into the chunk it is, repeat with a new index.
    // Do this until we have an index in the sequence that we know.

    // To find the chunk, we can use the quadratic formula:
    //   ax^2 + bx + c = 0 ==>
    //   (-b +/- sqrt(b^2 - 4ac)) / 2a
    // Our formula is the triangular number formula, but for a generic value v:
    //   n(n + 1) / 2 = v ==>
    //   n^2 + n - 2v = 0 ==>
    //   (-1 +/- sqrt(1 - (4 * 1 * -2v)) / 2
    // We don't need the negative root, and this will always put us inside the chunk. Accelerate to the end of the chunk with ceil and
    // we get the "getChunk" function:
    //  ceil((-1 + sqrt(1 + 8v)) / 2)

    // I don't know how much of the sequence I actually needed, but stumbled across 200 which worked and is quite fast to generate.
    const ans = [];
    for (let i = 0; i < input.length; i++) {
        // We don't count the seed, so subtract its length.
        let curr = shift + input.start + i - input.seed.length;
        while (curr > sequenceStart.length) {
            const chunk = getChunk(curr);
            const length = lengthUpToChunk(chunk);
            // Shift to the next index.
            curr = chunk + (length - curr) - 1;
        }
        ans.push(sequenceStart[curr]);
    }
    return ans.join('');
}

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\n');
const parsedInput = parseInput(input);
const sequenceStart = prepSequence(parsedInput);
console.log('Part 1:', solve(sequenceStart, parsedInput));
console.log('Part 2:', solve(sequenceStart, parsedInput, /* shift= */ 100000000000000));
