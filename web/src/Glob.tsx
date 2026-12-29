import { useId } from "react";
import type { Edition } from "./edition.ts";
import { KnitPattern, knit } from "./knit.tsx";

export type Mood = Edition["mood"] | "asleep" | "puzzled";

const LABELS: Record<Mood, string> = {
  smug: "Glob looking smug in an argyle sweater",
  heat: "Glob melting, sweater tied round his neck",
  drop: "Glob sweating, collar pulled up",
  asleep: "Glob asleep",
  puzzled: "Glob puzzled",
};

const INK = "#10291e";
const SKIN = "#ffa24d";
const TRIM = "#0d5b3a";
const PINK = "#ff9dba";
const CREAM = "#fffdf2";
const SKY = "#8fcaf0";

const LINE = {
  fill: "none",
  stroke: INK,
  strokeWidth: 4.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const BODY =
  "M80 22C124 22 146 54 146 90C146 126 122 142 80 142S14 126 14 90C14 54 36 22 80 22Z";
const MELTED =
  "M80 48C114 48 122 74 128 98C134 114 162 112 162 130C162 144 122 143 80 143S-2 144-2 130C-2 112 26 114 32 98C38 74 46 48 80 48Z";

const HAT = knit(
  4,
  12,
  (_, y) => {
    if (y < 4) return 0;
    return y >= 6 && y < 10 ? 2 : 1;
  },
  [PINK, CREAM, SKY],
  3.6,
);

function Ribbing({ d, width }: { d: string; width: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={TRIM} strokeWidth={width} />
      <path
        d={d}
        fill="none"
        stroke="#000"
        strokeOpacity=".2"
        strokeWidth={width}
        strokeDasharray="1.8 4.2"
      />
    </>
  );
}

function Shoe({ x, flip }: { x: number; flip: 1 | -1 }) {
  return (
    <g transform={`translate(${x} 140) scale(${flip} 1)`}>
      <path
        d="M-14 0H8C22 2 26 8 24 14H-14Z"
        fill="#fff"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M-5 0H7L10 12H-3Z" fill={TRIM} />
    </g>
  );
}

type ArmProps = { x: number; flip: 1 | -1; raised: boolean; sweater: string };

function Arm({ x, flip, raised, sweater }: ArmProps) {
  return raised ? (
    <g transform={`translate(${x} 112) scale(${flip} 1)`}>
      <path d="M-2 8C12 10 22 0 20-14L7-15C7-6 4-6-2-7Z" fill={sweater} />
      <path d="M6-15L21-14" stroke={TRIM} strokeWidth="6" />
      <circle cx="13" cy="-22" r="7" fill={SKIN} />
    </g>
  ) : (
    <g transform={`translate(${x} 110) scale(${flip} 1)`}>
      <path d="M0-8C14-10 24 2 22 14L8 17C8 10 4 8-2 8Z" fill={sweater} />
      <path d="M7 16L23 13" stroke={TRIM} strokeWidth="6" />
      <circle cx="17" cy="22" r="7" fill={SKIN} />
    </g>
  );
}

function Clothes({ mood, sweater }: { mood: Mood; sweater: string }) {
  const clip = useId();
  if (mood === "heat") {
    return (
      <>
        <path d="M33 97Q80 122 127 97L132 108Q80 134 28 108Z" fill={sweater} />
        <path
          d="M76 116L62 140M84 116L100 138"
          stroke={sweater}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path d="M60 142l-3 5M102 139l4 5" stroke={TRIM} strokeWidth="13" />
        <rect x="70" y="109" width="20" height="15" rx="6" fill={TRIM} />
      </>
    );
  }
  const collarUp = mood === "drop";
  const top = collarUp ? 96 : 101;
  return (
    <>
      <clipPath id={clip}>
        <path d={BODY} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d={`M0 ${top}Q80 ${top + 17} 160 ${top}V150H0Z`} fill={sweater} />
        <Ribbing d="M10 132Q80 150 150 132" width={10} />
        {collarUp ? (
          <Ribbing d="M4 91Q80 108 156 91" width={24} />
        ) : (
          <Ribbing d={`M8 ${top}Q80 ${top + 17} 152 ${top}`} width={11} />
        )}
      </g>
      <Arm
        x={collarUp || mood === "puzzled" ? 140 : 138}
        flip={1}
        raised={collarUp || mood === "puzzled"}
        sweater={sweater}
      />
      <Arm
        x={collarUp ? 20 : 22}
        flip={-1}
        raised={collarUp}
        sweater={sweater}
      />
    </>
  );
}

function RoundEyes({ y, look }: { y: number; look: [number, number] }) {
  return [58, 102].map((x) => (
    <g key={x}>
      <circle cx={x} cy={y} r="10" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx={x + look[0]} cy={y + look[1]} r="3.7" fill={INK} />
    </g>
  ));
}

function Face({ mood }: { mood: Mood }) {
  switch (mood) {
    case "smug":
      return (
        <>
          {[58, 102].map((x) => (
            <g key={x}>
              <path d={`M${x - 9} 69H${x + 9}`} {...LINE} />
              <path d={`M${x - 6} 70A6.5 6.5 0 0 0 ${x + 7} 70Z`} fill={INK} />
            </g>
          ))}
          <path d="M70 85Q84 92 96 81M94 58Q103 53 111 58" {...LINE} />
        </>
      );
    case "heat":
      return (
        <>
          <path d="M50 80Q58 75 66 83M94 83Q102 75 110 80" {...LINE} />
          <path d="M68 93Q80 87 92 93" {...LINE} />
          <path d="M78 92h11v7a5.5 5.5 0 0 1-11 0z" fill="#f2708f" />
        </>
      );
    case "drop":
      return (
        <>
          <RoundEyes y={63} look={[0, 1]} />
          <path d="M46 47L58 44M114 47L102 44" {...LINE} />
        </>
      );
    case "asleep":
      return (
        <>
          <path d="M49 69Q58 78 67 69M93 69Q102 78 111 69" {...LINE} />
          <circle cx="80" cy="87" r="4.5" fill={INK} />
          <path
            d="M136 14h13l-13 14h13M156-8h9l-9 10h9"
            {...LINE}
            stroke="var(--yarn-yellow)"
            strokeWidth="4"
          />
        </>
      );
    case "puzzled":
      return (
        <>
          <RoundEyes y={69} look={[-4, -2]} />
          <path d="M70 89Q76 84 81 88T92 87" {...LINE} />
        </>
      );
  }
}

function Visor() {
  return (
    <g transform="translate(8 22) scale(.9)">
      <path d="M27 50Q80 24 133 50L129 38Q80 12 31 38Z" fill={PINK} />
      <path
        d="M26 49Q80 26 134 49Q152 60 140 62Q80 38 20 62Q8 60 26 49Z"
        fill={TRIM}
      />
    </g>
  );
}

function BobbleHat() {
  const id = useId();
  return (
    <g transform="translate(0 -7)">
      <defs>
        <KnitPattern id={id} of={HAT} />
      </defs>
      <path
        d="M26 50C28 14 58 4 80 4S132 14 134 50Q80 30 26 50Z"
        fill={`url(#${id})`}
      />
      <Ribbing d="M24 51Q80 30 136 51" width={12} />
      <circle cx="80" cy="2" r="13" fill={TRIM} />
      <path
        d="M80-11v7M80 8v7M67 2h7M86 2h7M71-7l5 5M89-7l-5 5M71 11l5-5M89 11l-5-5"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
  );
}

const SWEAT: Partial<Record<Mood, [x: number, y: number, scale: number][]>> = {
  drop: [
    [24, 56, 0.9],
    [139, 58, 1.1],
    [152, 36, 0.75],
  ],
  heat: [
    [130, 76, 0.9],
    [28, 84, 0.8],
  ],
};

export function Glob({ mood, width }: { mood: Mood; width: number }) {
  const argyle = useId();
  const sweater = `url(#${argyle})`;
  const melting = mood === "heat";
  return (
    <svg
      className="glob"
      width={width}
      viewBox="-4 -14 168 172"
      role="img"
      aria-label={LABELS[mood]}
    >
      <defs>
        <pattern
          id={argyle}
          width="52"
          height="30"
          x="2"
          y="101"
          patternUnits="userSpaceOnUse"
        >
          <rect width="52" height="30" fill={CREAM} />
          <path d="M13 0L26 15L13 30L0 15Z" fill={SKY} />
          <path d="M39 0L52 15L39 30L26 15Z" fill={PINK} />
          <path
            d="M0 0L26 30M26 0L0 30M26 0L52 30M52 0L26 30"
            stroke={TRIM}
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
        </pattern>
      </defs>
      {!melting && (
        <>
          <Shoe x={56} flip={-1} />
          <Shoe x={104} flip={1} />
        </>
      )}
      <path d={melting ? MELTED : BODY} fill={SKIN} />
      <Clothes mood={mood} sweater={sweater} />
      <Face mood={mood} />
      {melting ? <Visor /> : <BobbleHat />}
      {SWEAT[mood]?.map(([x, y, scale]) => (
        <path
          key={x}
          d="M0-10C6-2 8 1 8 5A8 8 0 0 1-8 5C-8 1-6-2 0-10Z"
          transform={`translate(${x} ${y}) scale(${scale})`}
          fill="#4aa8e0"
          stroke="#fff"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
