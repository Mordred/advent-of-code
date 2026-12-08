import fs from 'fs/promises';
import { mod } from '#aoc/utils.ts';

const COLORS = 'roygbv';

// Forward distance from one waypoint color to the next waypoint of another: 1..6,
// where going to the same color again is a full lap.
const travel = (from: number, to: number) => mod(to - from - 1, COLORS.length) + 1;

const distance = (program: number[]) => {
  let total = 0;
  let cur = 0;
  for (const to of program) {
    total += travel(cur, to);
    cur = to;
  }
  return total; 
}

// A color's own instruction is a full lap, so once the robot reaches a color it
// drains it, and the next block is always the color behind the current one around
// the cycle. From red that order is r, v, b, g, y, o no matter how many of each the
// program holds - so part 2 is part 1 over the program sorted into that order.
const farthestFirst = [...Array(COLORS.length).keys()].map((k) => mod(COLORS.length - k, COLORS.length));

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();
  const program = raw.split('').map((c) => COLORS.indexOf(c));

  const remaining = Array(COLORS.length).fill(0);
  for (const to of program) remaining[to]++;

  console.log('Part 1:', distance(program));
  console.log('Part 2:', distance(farthestFirst.flatMap((c) => Array(remaining[c]).fill(c))));
}

run().catch((e) => console.error(e));
