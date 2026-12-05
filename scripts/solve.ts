import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

const repoRoot = path.resolve(import.meta.dirname, '..');

function printUsage(): never {
    console.error('Usage: npm run solve <year> <day>  (e.g., npm run solve 2026 4)');
    console.error('   or: npm run solve <year/day>    (e.g., npm run solve 2026/day-4)');
    process.exit(1);
}

function resolveDayDir(args: string[]): { year: string; dayFolder: string; dayPath: string } {
    let year: string;
    let rawDay: string;

    if (args.length === 1 && args[0].includes('/')) {
        const parts = args[0].split('/').filter(Boolean);
        if (parts.length < 2) {
            printUsage();
        }
        [year, rawDay] = parts;
    } else if (args.length >= 2) {
        [year, rawDay] = args;
    } else {
        printUsage();
    }

    const yearPath = path.join(repoRoot, year);
    if (!fs.existsSync(yearPath) || !fs.statSync(yearPath).isDirectory()) {
        console.error(`Year directory not found: ${year}`);
        process.exit(1);
    }

    const numericMatch = rawDay.replace(/^day-/i, '');
    const dayNumber = Number(numericMatch);
    const entries = fs.readdirSync(yearPath, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name);

    const matchedFolder = entries.find((name) => {
        if (name === rawDay) {
            return true;
        }
        if (!Number.isNaN(dayNumber) && /^day-\d+$/i.test(name)) {
            return Number(name.replace(/^day-/i, '')) === dayNumber;
        }
        return false;
    });

    if (!matchedFolder) {
        console.error(`Day "${rawDay}" not found under ${year}/. Available: ${entries.sort().join(', ')}`);
        process.exit(1);
    }

    return {
        year,
        dayFolder: matchedFolder,
        dayPath: path.join(yearPath, matchedFolder),
    };
}

const { year, dayFolder, dayPath } = resolveDayDir(process.argv.slice(2));
const solutionPath = path.join(dayPath, 'solution.ts');

if (!fs.existsSync(solutionPath)) {
    console.error(`Solution file not found: ${path.relative(repoRoot, solutionPath)}`);
    process.exit(1);
}

console.log(`--- Running ${year} / ${dayFolder} ---`);
process.chdir(dayPath);

const start = performance.now();
await import(pathToFileURL(solutionPath).href);
const elapsedMs = (performance.now() - start).toFixed(2);
console.log(`--- Completed in ${elapsedMs}ms ---`);
