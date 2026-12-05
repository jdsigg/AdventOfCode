import fs from 'node:fs';

// My boss input.
const BOSS_STATS = {
    hp: 109,
    damage: 8,
    armor: 2
};

interface ItemStats {
    cost: number;
    damage: number;
    armor: number;
}

type ShopItems = Record<string, Record<string, ItemStats>>;

function parseShop(): ShopItems {
    const shop = fs.readFileSync('./shop.txt', 'utf-8').split('\n\n');
    const items: ShopItems = {};
    // Weapons, Armor, Rings
    for (const category of shop) {
        const [header, ...categoryItems] = category.split('\n');
        const shopCategory = header.substring(0, header.indexOf(':'));
        const shopCategoryItems: Record<string, ItemStats> = {};
        for (const item of categoryItems) {
            const [name, ...rest] = item.trim().replace(/ +/g, ' ').split(' ');
            const [cost, damage, armor] = rest.map(Number);
            shopCategoryItems[name] = { cost, damage, armor };
        }
        items[shopCategory] = shopCategoryItems;
    }
    return items;
}

function part1(_items: ShopItems): void {
    let _empty: unknown;
    // You must choose a weapon.
    const _weapons = Object.keys('Weapon');
    // You can optionally choose an armor.
    // You can optionally choose 0, 1, or 2 rings.
    void BOSS_STATS;
    void _empty;
    void _weapons;
}

function part2(_input: ShopItems): void {
}

const items = parseShop();

console.log("Part 1:", part1(items));
void part2;
