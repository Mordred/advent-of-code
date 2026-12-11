import { toInt } from '#aoc/utils.ts';
import fs from 'fs/promises';

// "is between" can halve coordinates, so the system is solved in exact
// rationals - float elimination would hide bad pivots behind epsilon
// thresholds, and the answers must come out exactly integer.
class Fraction {
  readonly n: bigint;
  readonly d: bigint;

  constructor(n: bigint, d: bigint = 1n) {
    if (d < 0n) {
      n = -n;
      d = -d;
    }

    const g = gcd(n, d) || 1n;
    this.n = n / g;
    this.d = d / g;
  }

  add(other: Fraction) {
    return new Fraction(this.n * other.d + other.n * this.d, this.d * other.d);
  }

  sub(other: Fraction) {
    return new Fraction(this.n * other.d - other.n * this.d, this.d * other.d);
  }

  mul(other: Fraction) {
    return new Fraction(this.n * other.n, this.d * other.d);
  }

  div(other: Fraction) {
    return new Fraction(this.n * other.d, this.d * other.n);
  }

  isZero() {
    return this.n === 0n;
  }

  isInteger() {
    return this.d === 1n;
  }

  toString() {
    return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
  }
}

function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
}

const ZERO = new Fraction(0n);
const ONE = new Fraction(1n);
const TWO = new Fraction(2n);
const NEG_ONE = new Fraction(-1n);

type Point = [Fraction, Fraction];

type Equation = {
  // variable name -> coefficient, all on the left-hand side
  terms: Map<string, Fraction>;
  // the constant on the right-hand side, per coordinate
  constant: Point;
};

const parsePoint = (text: string): Point => {
  const [x, y] = text.split(',');
  return [new Fraction(BigInt(toInt(x))), new Fraction(BigInt(toInt(y)))];
};

// Each instruction is rewritten with variables left, constant right:
//   X is at P:          X               = P
//   Y is off from X:    Y - X           = off
//   Z is between X/Y:   2Z - X - Y      = 0
// Multiple definitions of the same name are separate equations; the
// information for part 2 lives exactly in those redundant-looking pairs.
const parseEquation = (line: string): Equation => {
  const parts = line.split(' ');
  const [name, is] = parts;
  if (is !== 'is') throw new Error(`invalid instruction: ${line}`);

  if (parts[2] === 'at') {
    return { terms: new Map([[name, ONE]]), constant: parsePoint(parts[3]) };
  }

  if (parts[3] === 'from') {
    const terms = new Map<string, Fraction>([
      [name, ONE],
      [parts[4], NEG_ONE],
    ]);
    return { terms, constant: parsePoint(parts[2]) };
  }

  if (parts[2] === 'between') {
    const terms = new Map<string, Fraction>([
      [name, TWO],
      [parts[3], NEG_ONE],
      [parts[5], NEG_ONE],
    ]);
    return { terms, constant: [ZERO, ZERO] };
  }

  throw new Error(`invalid instruction: ${line}`);
};

// Gauss-Jordan elimination: every equation takes a turn providing a pivot,
// is scaled to make that pivot monic, then its pivot variable is eliminated
// from all the other equations. Both coordinates ride along at once.
function eliminate(equations: Equation[]) {
  for (const eq of equations) {
    if (eq.terms.size === 0) continue;

    const pivot = eq.terms.keys().next().value!;
    const scale = eq.terms.get(pivot)!;

    for (const [name, coeff] of eq.terms) {
      eq.terms.set(name, coeff.div(scale));
    }
    eq.constant = [eq.constant[0].div(scale), eq.constant[1].div(scale)];

    for (const other of equations) {
      if (other === eq) continue;

      const coeff = other.terms.get(pivot);
      if (!coeff) continue;

      // other -= equation * coeff (iterate the equation's terms, mutate other's)
      for (const [name, pivotCoeff] of eq.terms) {
        const result = (other.terms.get(name) ?? ZERO).sub(pivotCoeff.mul(coeff));
        if (result.isZero()) other.terms.delete(name);
        else other.terms.set(name, result);
      }
      other.constant = [
        other.constant[0].sub(eq.constant[0].mul(coeff)),
        other.constant[1].sub(eq.constant[1].mul(coeff)),
      ];
    }
  }

  const solved = new Map<string, Point>();
  for (const eq of equations) {
    if (eq.terms.size === 1) {
      // A term standing alone is solved; it may carry a non-unit coefficient.
      const [name, coeff] = [...eq.terms][0]!;
      solved.set(name, [eq.constant[0].div(coeff), eq.constant[1].div(coeff)]);
    }
  }

  return solved;
}

async function run() {
  const raw = (await fs.readFile(process.argv[2], 'utf-8')).trim();

  const solved = eliminate(raw.split('\n').map(parseEquation));

  const report = (label: string, name: string) => {
    const point = solved.get(name);
    console.log(`${label}:`, point ? `${point[0].n},${point[1].n}` : 'not determined');
  };

  report('Part 1', 'SHOVEL');
  report('Part 2', 'X');
}

run().catch((e) => console.error(e));
