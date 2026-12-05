import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');

const SOLUTION_TEMPLATE = `import fs from 'node:fs';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split('\\n');

function part1(lines: string[]): number {
    void lines;
    return 0;
}

function part2(lines: string[]): number {
    void lines;
    return 0;
}

console.log('Part 1:', part1(input));
console.log('Part 2:', part2(input));
`;

function printUsage(): never {
    console.error('Usage: npm run create <year> <day>  (e.g., npm run create 2026 5)');
    console.error('   or: npm run create <year/day>    (e.g., npm run create 2026/day-05)');
    process.exit(1);
}

function parseArgs(args: string[]): { year: string; rawDay: string } {
    if (args.length === 1 && args[0].includes('/')) {
        const parts = args[0].split('/').filter(Boolean);
        if (parts.length < 2) {
            printUsage();
        }
        return { year: parts[0], rawDay: parts[1] };
    }
    if (args.length >= 2) {
        return { year: args[0], rawDay: args[1] };
    }
    printUsage();
}

function inferDayFolderName(yearPath: string, rawDay: string): string {
    if (/^day-/i.test(rawDay)) {
        return rawDay;
    }

    if (!/^\d+$/.test(rawDay)) {
        console.error(`Invalid day "${rawDay}". Expected a day number (e.g., 5) or folder name (e.g., day-05).`);
        process.exit(1);
    }

    const dayNumber = Number(rawDay);

    if (fs.existsSync(yearPath) && fs.statSync(yearPath).isDirectory()) {
        const existingDirs = fs.readdirSync(yearPath, { withFileTypes: true })
            .filter((e) => e.isDirectory() && /^day-\d+$/i.test(e.name))
            .map((e) => e.name);

        // Reuse existing folder if this numeric day already exists under any padding.
        const existingMatch = existingDirs.find(
            (name) => Number(name.replace(/^day-/i, '')) === dayNumber,
        );
        if (existingMatch) {
            return existingMatch;
        }

        // Preserve explicit leading zeros if caller wrote e.g. "05".
        if (rawDay.length > 1 && rawDay.startsWith('0')) {
            return `day-${rawDay}`;
        }

        // Otherwise match the padding convention of sibling folders in this year.
        if (existingDirs.length > 0) {
            const sampleDigits = existingDirs[0].replace(/^day-/i, '');
            const padWidth = sampleDigits.startsWith('0') || sampleDigits.length > 1
                ? sampleDigits.length
                : 1;
            // Distinguish unpadded years (e.g., day-1..day-4) from zero-padded years (day-01, day-001).
            const hasZeroPaddedSingleDigit = existingDirs.some((name) => /^day-0\d*$/i.test(name));
            const hasUnpaddedSingleDigit = existingDirs.some((name) => /^day-[1-9]$/i.test(name));
            if (hasUnpaddedSingleDigit && !hasZeroPaddedSingleDigit) {
                return `day-${dayNumber}`;
            }
            return `day-${String(dayNumber).padStart(padWidth, '0')}`;
        }
    }

    if (rawDay.length > 1 && rawDay.startsWith('0')) {
        return `day-${rawDay}`;
    }

    // Default for a brand-new year: 2-digit zero-padded (day-01).
    return `day-${String(dayNumber).padStart(2, '0')}`;
}

const { year, rawDay } = parseArgs(process.argv.slice(2));

if (!/^\d{4}$/.test(year)) {
    console.error(`Invalid year "${year}". Expected a 4-digit year (e.g., 2026).`);
    process.exit(1);
}

const yearPath = path.join(repoRoot, year);
const dayFolder = inferDayFolderName(yearPath, rawDay);
const dayPath = path.join(yearPath, dayFolder);
const solutionPath = path.join(dayPath, 'solution.ts');
const inputPath = path.join(dayPath, 'input.txt');

if (fs.existsSync(solutionPath)) {
    console.error(`Already exists: ${path.relative(repoRoot, solutionPath)} (refusing to overwrite)`);
    process.exit(1);
}

fs.mkdirSync(dayPath, { recursive: true });
fs.writeFileSync(solutionPath, SOLUTION_TEMPLATE, 'utf-8');

const createdFiles = [path.relative(repoRoot, solutionPath)];
if (!fs.existsSync(inputPath)) {
    fs.writeFileSync(inputPath, '', 'utf-8');
    createdFiles.push(path.relative(repoRoot, inputPath));
}

console.log(`Created boilerplate in ${path.relative(repoRoot, dayPath)}/:`);
for (const file of createdFiles) {
    console.log(`  - ${file}`);
}
console.log(`\nRun with: npm run solve ${year} ${rawDay}`);
