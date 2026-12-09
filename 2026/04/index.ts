import fs from 'fs/promises';

const UNKNOWN = '?';

function minInstructions(barcode: string) {
  for (let p = 1; p < barcode.length; p++) {
    const pinned = new Array<string | null>(p).fill(null);

    const works = barcode.split('').every((color, i) => {
      if (color === UNKNOWN) {
        return true;
      }

      if (pinned[i % p] === null) {
        pinned[i % p] = color;
      }

      return pinned[i % p] === color;
    });

    if (works) {
      return p;
    }
  }

  return barcode.length;
}

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();
  const barcodes = raw.split('\n');

  const part1 = barcodes.reduce((acc, barcode) => acc + minInstructions(barcode), 0);
  console.log('Part 1:', part1);

  const part2 = minInstructions(barcodes.join(''));
  console.log('Part 2:', part2);
}

run().catch((e) => console.error(e));
