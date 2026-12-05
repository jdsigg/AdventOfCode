import fs from 'node:fs';

const input = fs.readFileSync('./input.txt', 'utf-8').split('\n');

interface State {
    regA: bigint;
    regB: bigint;
    regC: bigint;
    program: bigint[];
}

function parseLine(line: string): string {
    if (!line) {
        return '';
    }
    return line.split(': ')[1];
}

function getCombo(value: bigint, state: State): bigint {
    switch (value) {
        case 0n:
        case 1n:
        case 2n:
        case 3n:
            return value;
        case 4n:
            return state.regA;
        case 5n:
            return state.regB;
        case 6n:
            return state.regC;
        default:
            throw new Error(`Invalid combo operand: ${value}`);
    }
}

function part1(state: State): string {
    const program = state.program;
    const output: string[] = [];
    for (let i = 0; i < program.length; i += 2) {
        const instr = program[i];
        const next = BigInt(program[i + 1]);
        switch (instr) {
            case 0n:
                state.regA = state.regA / 2n ** getCombo(next, state);
                break;
            case 1n:
                state.regB ^= next;
                break;
            case 2n:
                state.regB = getCombo(next, state) % 8n;
                break;
            case 3n:
                if (state.regA === 0n) {
                    continue;
                }
                i = Number(next) - 2;
                break;
            case 4n:
                state.regB ^= state.regC;
                break;
            case 5n:
                output.push((getCombo(next, state) % 8n).toString());
                break;
            case 6n:
                state.regB = state.regA / 2n ** getCombo(next, state);
                break;
            case 7n:
                state.regC = state.regA / 2n ** getCombo(next, state);
        }
    }
    return output.join(',');
}

const [a, , , , program] = input.map(parseLine);
const state: State = {
    regA: BigInt(a),
    regB: 0n,
    regC: 0n,
    program: program.split(',').map(BigInt),
};
console.log('Part 1:', part1(state));

const numbersToSequencePosition: Record<string, Set<number>> = {};
// This is not generic - it is specific to my input program (2,4,1,3,7,5,0,3,4,3,1,5,5,5,3,0).
// To calculate this yourself, run your program, tracking the first character of program outputs, until the subsequence repeats itself.
const sequence =
    '7562301751623014356230051162300275623133516231303562312111623126756222575162225435622245116222427562237351622370356223611162236675631417516314143563140511631402756315335163153035631521116315267563065751630654356306451163064275630773516307703563076111630766756070175160701435607005116070027560713351607130356071211160712675606257516062543560624511606242756063735160637035606361116063667561541751615414356154051161540275615533516155303561552111615526756146575161465435614645116146427561477351614770356147611161476675663017516630143566300511663002756631335166313035663121116631267566225751662254356622451166224275662373516623703566236111662366756714175167141435671405116714027567153351671530356715211167152675670657516706543567064511670642756707735167077035670761116707667564701751647014356470051164700275647133516471303564712111647126756462575164625435646245116462427564637351646370356463611164636675655417516554143565540511655402756555335165553035655521116555267565465751654654356546451165464275654773516547703565476111654766';
for (let i = 0; i < sequence.length; i++) {
    const n = sequence[i];
    if (!(n in numbersToSequencePosition)) {
        numbersToSequencePosition[n] = new Set();
    }
    numbersToSequencePosition[n].add(i);
}

interface RangeItem {
    rangeStart: bigint;
    rangeEnd: bigint;
    programIndex: number;
}

const programNumbers = program.split(',');
const queue: RangeItem[] = [{ rangeStart: 2n ** 45n, rangeEnd: 2n ** 48n - 1n, programIndex: 15 }];
let minVal = 2n ** 64n; // We know our value must be between [2n**45n and 2n**48n - 1)
while (queue.length > 0) {
    const { rangeStart, rangeEnd, programIndex } = queue.shift()!;
    if (programIndex === -1) {
        if (rangeStart < minVal) {
            minVal = rangeStart;
        }
        continue;
    }

    const repetitionSize = 2n ** (3n * BigInt(programIndex));
    const sequenceStart = repetitionSize;
    const newProgramIndex = programIndex - 1;
    const blockSize = BigInt(sequence.length) * repetitionSize;
    for (const position of numbersToSequencePosition[programNumbers[programIndex]]) {
        // We need to find the closest possible sequence to rangeStart. No need to floor - BigInt uses integer division.
        let currentSequenceStart = sequenceStart + blockSize * ((rangeStart - sequenceStart) / blockSize);
        while (currentSequenceStart <= rangeEnd) {
            const possibleRangeStart = currentSequenceStart + BigInt(position) * repetitionSize;
            const possibleRangeEnd = possibleRangeStart + repetitionSize - 1n;

            if (possibleRangeStart >= rangeStart && possibleRangeEnd <= rangeEnd) {
                // Case 1.
                queue.push({
                    rangeStart: possibleRangeStart,
                    rangeEnd: possibleRangeEnd,
                    programIndex: newProgramIndex,
                });
            } else if (possibleRangeStart < rangeStart && possibleRangeEnd >= rangeStart) {
                // Case 2.
                queue.push({
                    rangeStart,
                    rangeEnd: possibleRangeEnd,
                    programIndex: newProgramIndex,
                });
            } else if (possibleRangeStart <= rangeEnd && rangeEnd < possibleRangeEnd) {
                // Case 3.
                queue.push({
                    rangeStart: possibleRangeStart,
                    rangeEnd,
                    programIndex: newProgramIndex,
                });
            }
            currentSequenceStart += blockSize;
        }
    }
}
console.log('Part 2:', minVal);
