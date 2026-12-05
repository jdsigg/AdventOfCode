import fs from 'node:fs';

const input = fs.readFileSync('./input.txt', 'utf-8').split('\n');

interface FileEntry {
    name: string;
    size: number;
}

interface DirNode {
    name: string;
    parent?: DirNode;
    files: FileEntry[];
    dirs: Record<string, DirNode>;
}

interface DirSize {
    name: string;
    size: number;
}

function buildDirectoryTree(input: string[]): DirNode {
    const tree: DirNode = { name: '/', files: [], dirs: {} };
    let curr = tree;
    for (const line of input) {
        if (line === "$ cd /") {
            curr = tree;
            continue;
        }

        if (line === "$ cd ..") {
            curr = curr.parent!;
            continue;
        }

        if (line === "$ ls") {
            // Do nothing - assume anything ls and a following system command is separated
            // by directory info (that which is generated via "ls").
            continue;
        }

        const [p1, p2, identifier] = line.split(" ");

        if (p1 === "$" && p2 === "cd") {
            curr = curr.dirs[identifier];
            continue;
        }

        if (p1 === "dir") {
            if (!(p2 in curr.dirs)) {
                // Create a directory if it does not exist
                curr.dirs[p2] = { parent: curr, name: p2, files: [], dirs: {} };
            }
            continue;
        }

        // By now, this must be a file. Store its metadata in the current directory.
        curr.files.push({ name: p2, size: parseInt(p1) });
    }
    return tree;
}

function getDirectorySizes(directoryTree: DirNode): DirSize[] {
    const sizes: DirSize[] = [];
    function traverse(node: DirNode): number {
        let dirSize = 0;
        for (const file of node.files) {
            dirSize += file.size;
        }

        for (const subDir of Object.values(node.dirs)) {
            dirSize += traverse(subDir);
        }
        sizes.push({ name: node.name, size: dirSize });
        return dirSize;
    }
    traverse(directoryTree);
    return sizes;
}

function part1(directorySizes: DirSize[]): number {
    return directorySizes.filter(({ size }) => size <= 100000).reduce((acc, { size }) => acc + size, 0);
}

function part2(directorySizes: DirSize[]): number {
    const FREE_SPACE = 70000000;
    const NEEDED_SPACE = 30000000;
    const usedSpace = directorySizes.filter(({ name }) => name === '/')[0].size;
    const spaceNeeded = NEEDED_SPACE - (FREE_SPACE - usedSpace);
    return directorySizes.filter(({ size }) => size >= spaceNeeded).sort((a, b) => a.size - b.size)[0].size;
}

const directorySizes = getDirectorySizes(buildDirectoryTree(input));
console.log("Part 1: " + part1(directorySizes));
console.log("Part 2: " + part2(directorySizes));
