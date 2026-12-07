import fs from 'node:fs';
import { allPermutationsUpToSize } from '../../common/utils/sequence.ts';
import { Queue } from '../../common/structures/queue.ts';

const input: string[] = fs.readFileSync('./input.txt', 'utf-8').trim().split(' ');

interface Button {
    press: (curr: number) => number
}

/**
 * Button for inputs like [A].
 */
class NumberButton implements Button {
    private readonly n: number;

    constructor(n: number) {
        this.n = n;
    }

    press(curr: number): number {
        if (curr === 0) {
            return this.n;
        }
        
        return (curr * 10) + this.n;
    }
}

/**
 * Button for inputs like [*A].
 */
class MultiplyButton implements Button {
    private readonly n: number;

    constructor(n: number) {
        this.n = n;
    }

    press(curr: number): number {
        return this.n * curr;
    }
}

/**
 * Button for inputs like [/A] and [bksp].
 */
class DivideButton implements Button {
    private readonly n: number;

    constructor(n: number) {
        this.n = n;
    }

    press(curr: number): number {
        return Math.floor(curr / this.n);
    }
}

/**
 * Button for inputs like [A->B].
 */
class ReplaceButton implements Button {
    private readonly n: string;
    private readonly m: string;

    constructor(n:string, m:string) {
        this.n = n;
        this.m = m;
    }

    press(curr: number): number {
        const asStr = `${curr}`;
        const replacement = asStr.replaceAll(this.n, this.m);
        return Number(replacement);
    }
}

/**
 * Button for inputs like [oct].
 */
class OctalButton implements Button {
    press(curr: number): number {
        return Number(curr.toString(8));
    }
}

function parseButton(str: string): Button {
    const contents = str.substring(1, str.length - 1);
    if (contents === 'bksp') {
        // Backspace is just a divide by 10.
        return new DivideButton(10);
    }
    if (contents === "oct") {
        return new OctalButton();
    }
    if (contents.includes('->')) {
        const [a, b] = contents.split('->');
        return new ReplaceButton(a, b);
    }
    if (contents.startsWith('/')) {
        return new DivideButton(Number(contents.slice(1)));
    }
    if (contents.startsWith('*')) {
        return new MultiplyButton(Number(contents.slice(1)));
    }

    return new NumberButton(Number(contents));
}

interface Step {
    button: Button,
    value: number,
    count: number
}

function part1(buttons: Button[]): number {
    const queue = new Queue<Step>();
    for (const button of buttons) {
        queue.enqueue({
            button,
            count: 0,
            value: 0
        });
    }

    const seen = new Set<number>();
    while(!queue.isEmpty()) {
        const step = queue.dequeue();
        if (!step) {
            continue;
        }
        const { count, value, button } = step;
        if (count >= 3) {
            continue;
        }
        const nextValue = button.press(value);
        seen.add(nextValue);
        for (const button of buttons) {
            queue.enqueue({
                button,
                count: count + 1,
                value: nextValue
            });
        }
    }

    return [...seen].reduce((a, b) => a + b);
}

function part2(buttons: Button[]): number {
    const queue = new Queue<Step>();
    for (const button of buttons) {
        queue.enqueue({
            button,
            count: 0,
            value: 0
        });
    }

    const seen = new Set<number>();
    while(!queue.isEmpty()) {
        const step = queue.dequeue();
        if (!step) {
            continue;
        }
        const { count, value, button } = step;
        let nextValue = button.press(value);
        // Trim values larger than 4 digits.
        if (nextValue > 9999) {
            nextValue = value;
        }
        // Since every value re-presses all buttons, it doesn't matter
        // how we get to next value. Just that we get to it.
        if (seen.has(nextValue)) {
            continue;
        }
        seen.add(nextValue);
        for (const button of buttons) {
            queue.enqueue({
                button,
                count: count + 1,
                value: nextValue
            });
        }
    }

    return [...seen].reduce((a, b) => a + b);
}

const buttons: Button[] = [];
for (const str of input) {
    buttons.push(parseButton(str));
}

console.log('Part 1:', part1(buttons));
console.log('Part 2:', part2(buttons));
