import fs from 'fs/promises';
import { toInt, product } from '#aoc/utils.ts';

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();
  const data = raw.split('\n').map(toInt);

  const counts = data.reduce((acc, cur) => {
    acc[cur] ??= 0
    acc[cur]++;
    return acc;
  }, {} as Record<string, number>);

  const sorted = Object.entries(counts).toSorted((a, b) => (b[1] - a[1]));

  const part1 = product(sorted.slice(0, 3).map(([k]) => toInt(k)));
  console.log('Part 1:', part1);
  
  const part2 = product(sorted.slice(-3).map(([k]) => toInt(k)));
  console.log('Part 2:', part2);
}

run().catch((e) => console.error(e));
