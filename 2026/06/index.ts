import fs from 'fs/promises';
import { type Coords, toInt } from '#aoc/utils.ts';

const ANCHORS: [number, Coords][] = [
  [1, [47, 30]],
  [2, [29, 59]],
  [3, [56, 35]],
];

const TARGET = 2026;

const ORIENTATIONS: ((p: Coords) => Coords)[] = [
  ([a, b]) => [a, b],
  ([a, b]) => [b, a],
  ([a, b]) => [-a, b],
  ([a, b]) => [b, -a],
  ([a, b]) => [-a, -b],
  ([a, b]) => [-b, -a],
  ([a, b]) => [a, -b],
  ([a, b]) => [-b, a],
];

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();
  const lights = raw.split('\n').map((line) => {
    const [id, connections] = line.split('-');
    return { id: toInt(id), connections: connections.split(',').map(toInt) };
  });

  // Calculate the wires map
  const wires = new Map<number, Set<number>>();
  for (const light of lights) {
    for (const connection of light.connections) {
      if (!wires.has(light.id)) {
        wires.set(light.id, new Set());
      }
      if (!wires.has(connection)) {
        wires.set(connection, new Set());
      }
      wires.get(light.id)!.add(connection);
      wires.get(connection)!.add(light.id);
    }
  }

  const size = Math.round(Math.sqrt(wires.size));
  const corners = [...wires].filter(([id, connected]) => connected.size === 2);

  const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => null as number | null));
  grid[0][0] = corners[0][0];
  const [first, second] = [...wires.get(corners[0][0])!];
  grid[0][1] = first;
  grid[1][0] = second;

  const remaining = (id: number, except: number[]) => [...wires.get(id)!].filter((x) => !except.includes(x));

  // Fill the grid diagonally, starting from the top-left corner and moving to the bottom-right corner.
  for (let sum = 1; sum < size * 2 - 1; sum++) {
    for (let r = Math.max(1, sum - size + 1); r <= Math.min(size - 1, sum - 1); r++) {
      const c = sum - r;
      const above = grid[r - 1][c]!;
      const left = grid[r][c - 1]!;
      const candidates = [...wires.get(above)!].filter((id) => wires.get(left)!.has(id) && id !== grid[r - 1][c - 1]);
      grid[r][c] = candidates[0];
    }

    for (const [r, c] of sum >= 2 && sum <= size - 1
      ? ([
          [sum, 0],
          [0, sum],
        ] as Coords[])
      : []) {
      const prev = r === 0 ? grid[0][c - 1]! : grid[r - 1][0]!;
      const side = r === 0 ? grid[1][c - 1]! : grid[r - 1][1]!;
      const back = r === 0 ? grid[0][c - 2]! : grid[r - 2][0]!;
      const candidates = remaining(prev, [back, side]);
      grid[r][c] = candidates[0];
    }
  }

  const positions = new Map<number, Coords>();
  grid.forEach((row, r) => row.forEach((id, c) => positions.set(id!, [r, c])));

  const middle = (grid.length - 1) / 2;
  console.log('Part 1:', grid[middle][middle]);

  const [anchorId, anchorTarget] = ANCHORS[0];
  const matches: Coords[] = [];

  // Try all orientations of the grid and check if the anchors match the target positions
  for (const orient of ORIENTATIONS) {
    const moved = orient(positions.get(anchorId)!);
    const offset: Coords = [anchorTarget[0] - moved[0], anchorTarget[1] - moved[1]];

    const fits = ANCHORS.slice(1).every(([id, want]) => {
      const p = orient(positions.get(id)!);
      return p[0] + offset[0] === want[0] && p[1] + offset[1] === want[1];
    });

    if (!fits) continue;
    const p = orient(positions.get(TARGET)!);
    matches.push([p[0] + offset[0], p[1] + offset[1]]);
  }

  console.log('Part 2:', matches.length > 0 ? matches[0].join(',') : 'No match found');
}

run().catch((e) => console.error(e));
