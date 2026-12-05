import fs from 'node:fs';

const input = fs.readFileSync('./input.txt', 'utf-8');

type RuleMap = Record<string, Set<string>>;

function parseInput(input: string): [RuleMap, string] {
    const [rules, str] = input.split('\n\n');
    const ruleMap: RuleMap = {};
    for (const rule of rules.split('\n')) {
        const [from, to] = rule.split(' => ');
        if (!(from in ruleMap)) {
            ruleMap[from] = new Set<string>();
        }
        ruleMap[from].add(to);
    }
    return [ruleMap, str];
}

function part1(ruleMap: RuleMap, str: string): number {
    const uniqueStrs = new Set<string>();
    for (const [rule, transformations] of Object.entries(ruleMap)) {
        const matches = str.matchAll(new RegExp(rule, 'g'));
        for (const match of matches) {
            const start = match.index;
            const end = start + rule.length;
            for (const transformation of transformations) {
                uniqueStrs.add(str.substring(0, start) + transformation + str.substring(end));
            }
        }
    }

    return uniqueStrs.size;
}

const [ruleMap, str] = parseInput(input);
console.log("Part 1:", part1(ruleMap, str));
