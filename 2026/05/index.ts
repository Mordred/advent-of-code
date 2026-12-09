import fs from 'fs/promises';
import { sum } from '#aoc/utils.ts';

const MAX_DISPLAY = 9999; // the screen shows at most four digits

type Button = (value: number) => number;

function parseButtons(line: string, max: number): Button[] {
  return [...line.matchAll(/\[([^\]]*)\]/g)].map(([, b]) => {
    const op = (v: number): number => {
      const digits = String(v);
      if (b === 'oct') {
        return Number(v.toString(8));
      }

      if (b === 'bksp') {
        return Number(String(v).slice(0, -1) || 0);
      }

      if (b.startsWith('*')) {
        return v * Number(b.slice(1));
      }

      if (b.startsWith('/')) {
        return Math.floor(v / Number(b.slice(1)));
      }

      if (b.includes('->')) {
        const [from, to] = b.split('->');
        return Number(String(v).replaceAll(from, to));
      }

      return Number(digits + b);
    };

    return (v: number) => {
      const next = op(v);
      return next > max ? v : next;
    };
  });
}

interface State {
  pressed: number;
  value: number;
}

const encode = (state: State) => `${state.pressed}:${state.value}`;
const decode = (str: string): State => {
  const [pressed, value] = str.split(':').map(Number);
  return { pressed, value };
};

function reachable(buttons: Button[], maxPresses?: number) {
  const states = new Set<string>([`0:0`]);
  const found = new Set<number>([0]);

  // Explore all reachable values until no new values are found
  for (let i = 0; i < states.size; i++) {
    const state = decode([...states][i]);
    for (const button of buttons) {
      if (maxPresses !== undefined && state.pressed >= maxPresses) {
        continue;
      }

      const next = button(state.value);
      if (!found.has(next)) {
        found.add(next);
        states.add(encode({ pressed: state.pressed + 1, value: next }));
      }
    }
  }

  return found;
}

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();

  console.log('Part 1:', sum([...reachable(parseButtons(raw, Infinity), 3)]));
  console.log('Part 2:', sum([...reachable(parseButtons(raw, MAX_DISPLAY))]));
}

run().catch((e) => console.error(e));
