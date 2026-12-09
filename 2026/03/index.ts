import fs from 'fs/promises';

const TREE = '#';
const GROUND = '.';

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();
  const grid = raw.split('\n').map((c) => c.split(''));

  const H = grid.length;
  const W = grid[0].length;

  const trees: [number, number][] = [];
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      if (grid[r][c] === TREE) trees.push([r, c]);
    }
  }

  const isTree = (r: number, c: number) => r >= 0 && r < H && c >= 0 && c < W && grid[r][c] === TREE;

  let part1 = 0;
  let part2 = 0;
  for (const [r1, c1] of trees) {
    for (const [r2, c2] of trees) {
      const dr = r2 - r1;
      const dc = c2 - c1;
      if (dr <= 0 || dc < 0) continue;

      if (isTree(r1 + dr - dc, c1 + dc + dr) && isTree(r1 - dc, c1 + dr)) {
        part2++;
        if (dc === 0) {
          part1++;
        }
      }
    }
  }

  console.log('Part 1:', part1);
  console.log('Part 2:', part2);
}

run().catch((e) => console.error(e));
