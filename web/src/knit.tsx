import { useId } from "react";

// Knitting drawn stitch by stitch: every stitch is a small V, so patterns read as real knit.

const n1 = (value: number) => value.toFixed(1);

function stitch(x: number, y: number, w: number, h: number) {
  const mid = x + w / 2;
  const gap = w * 0.05;
  const half = (edge: number) =>
    `M${n1(edge)} ${n1(y)}L${n1(mid)} ${n1(y + h * 0.42)}V${n1(y + h * 1.16)}L${n1(edge)} ${n1(y + h * 0.72)}Z`;
  return half(x + gap) + half(x + w - gap);
}

/** Which yarn, by index, the stitch at column x and row y uses. */
type Chart = (x: number, y: number) => number;

/** A repeating knit tile. The first yarn is also the ground behind the stitches. */
export type Knit = {
  width: number;
  height: number;
  yarns: { color: string; path: string }[];
};

export function knit(
  columns: number,
  rows: number,
  chart: Chart,
  colors: string[],
  size = 6,
): Knit {
  const rowHeight = size * 0.86;
  const paths = colors.map(() => "");
  // One extra row above and below, so stitches that cross the tile's edge meet.
  for (let y = -1; y <= rows; y++) {
    for (let x = 0; x < columns; x++) {
      paths[chart(x, (y + rows) % rows)] += stitch(
        x * size,
        y * rowHeight,
        size,
        rowHeight,
      );
    }
  }
  return {
    width: columns * size,
    height: rows * rowHeight,
    yarns: colors.map((color, i) => ({ color, path: paths[i] ?? "" })),
  };
}

export function KnitPattern({ id, of }: { id: string; of: Knit }) {
  const ground = { width: of.width, height: of.height + 1 };
  return (
    <pattern
      id={id}
      width={of.width}
      height={of.height.toFixed(2)}
      patternUnits="userSpaceOnUse"
    >
      <rect {...ground} fill={of.yarns[0]?.color} />
      <rect {...ground} opacity=".22" />
      {of.yarns.map(({ color, path }) => (
        <path key={color} d={path} fill={color} />
      ))}
    </pattern>
  );
}

const picture =
  (rows: string[]): Chart =>
  (x, y) =>
    Number(rows[y]?.[x]);

const argyle =
  (size: number): Chart =>
  (x, y) => {
    if ((x + y + 1) % size === 0 || (x - y + size * 2) % size === 0) return 3;
    const middle = (size - 1) / 2;
    const away = Math.abs((x % size) - middle) + Math.abs(y - middle);
    if (away >= size / 2 - 0.5) return 0;
    return x < size ? 1 : 2;
  };

const zigzag =
  (width: number, stripes: number[]): Chart =>
  (x, y) =>
    stripes[
      (y + Math.abs((x % (width * 2)) - width)) % stripes.length
    ] as number;

const checks: Chart = (x, y) => {
  if (x < 4 && y < 4) return 1;
  return x >= 4 && y >= 4 ? 0 : 2;
};

const FAIR_ISLE = picture([
  "00000000",
  "11111111",
  "00022000",
  "00222200",
  "02200220",
  "22000022",
  "02200220",
  "00222200",
  "00022000",
  "11111111",
  "00000000",
]);

const DOTS = picture([
  "0000000000",
  "0001111000",
  "0011111100",
  "0011111100",
  "0011111100",
  "0001111000",
  "0000000000",
  "2222222222",
]);

const yarn = (name: string) => `var(--yarn-${name})`;

export const ARGYLE = knit(
  28,
  14,
  argyle(14),
  ["green", "pink", "sky", "yellow"].map(yarn),
);

/** Each section's own pattern. */
export const PATTERNS = {
  play: knit(
    12,
    9,
    zigzag(6, [1, 1, 1, 2, 2, 2, 0, 0, 0]),
    ["yellow", "orange", "cream"].map(yarn),
  ),
  news: knit(8, 11, FAIR_ISLE, ["cream", "blue", "sky"].map(yarn)),
  money: knit(10, 8, DOTS, ["pink", "berry", "cream"].map(yarn)),
  tech: knit(8, 8, checks, ["green", "yellow", "leaf"].map(yarn)),
};

export type SectionId = keyof typeof PATTERNS;

/** A full-width strip of knitting. */
export function Band({ of, height }: { of: Knit; height: number }) {
  const id = useId();
  return (
    <svg className="band" height={height} aria-hidden="true">
      <defs>
        <KnitPattern id={id} of={of} />
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** The ribbed edge that finishes a piece of knitting. */
export function Rib({
  color,
  height = 14,
}: {
  color: string;
  height?: number;
}) {
  const id = useId();
  return (
    <svg className="band" height={height} aria-hidden="true">
      <defs>
        <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={color} />
          <rect x="5.5" width="2.5" height="8" opacity=".2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// Only the letters the knitted names need.
const LETTERS: Record<string, string> = {
  A: "011110 110011 110011 111111 110011 110011 110011",
  B: "111110 110011 110011 111110 110011 110011 111110",
  C: "011111 110000 110000 110000 110000 110000 011111",
  D: "111110 110011 110011 110011 110011 110011 111110",
  E: "111111 110000 110000 111110 110000 110000 111111",
  F: "111111 110000 110000 111110 110000 110000 110000",
  G: "011111 110000 110000 110111 110011 110011 011111",
  H: "110011 110011 110011 111111 110011 110011 110011",
  I: "11 11 11 11 11 11 11",
  K: "110011 110110 111100 111000 111100 110110 110011",
  L: "110000 110000 110000 110000 110000 110000 111111",
  M: "1100011 1110111 1111111 1101011 1100011 1100011 1100011",
  N: "1100011 1110011 1111011 1101111 1100111 1100011 1100011",
  O: "011110 110011 110011 110011 110011 110011 011110",
  P: "111110 110011 110011 111110 110000 110000 110000",
  R: "111110 110011 110011 111110 111100 110110 110011",
  S: "011111 110000 110000 011110 000011 000011 111110",
  T: "111111 001100 001100 001100 001100 001100 001100",
  U: "110011 110011 110011 110011 110011 110011 011110",
  V: "110011 110011 110011 110011 110011 011110 001100",
  W: "1100011 1100011 1100011 1101011 1111111 1110111 1100011",
  Y: "110011 110011 110011 011110 001100 001100 001100",
  " ": "000 000 000 000 000 000 000",
};

function spell(text: string) {
  let left = 0;
  let backing = "";
  let stitches = "";
  for (const letter of text.toUpperCase()) {
    const shape = LETTERS[letter];
    if (!shape) throw new Error(`No knitted letter for "${letter}"`);
    const rows = shape.split(" ");
    rows.forEach((row, y) => {
      [...row].forEach((cell, i) => {
        if (cell !== "1") return;
        const x = (left + i) * 8;
        backing += `M${x} ${y * 8 + 1}h8v8.4h-8z`;
        stitches += stitch(x, y * 8, 8, 8);
      });
    });
    left += (rows[0]?.length ?? 0) + 1.5;
  }
  return { width: (left - 1.5) * 8, backing, stitches };
}

/** A section heading, knitted. Screen readers get the plain text. */
export function KnitHeading({ text }: { text: string }) {
  const { width, backing, stitches } = spell(text);
  return (
    <>
      <h2 className="hidden-name">{text}</h2>
      <svg
        className="word"
        viewBox={`0 0 ${width} 58`}
        preserveAspectRatio="xMinYMid meet"
        aria-hidden="true"
      >
        <g fill="var(--title)">
          <path d={backing} opacity=".72" />
          <path d={stitches} />
        </g>
      </svg>
    </>
  );
}
