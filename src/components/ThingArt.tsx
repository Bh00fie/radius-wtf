import type { ReactElement } from "react";
import type { ThingId } from "@/lib/things";

/*
 * Every drawing is centred on 0,0 and is exactly 100 units in radius, so the
 * game can scale it to the day's circle. Nothing may stick out past 100: the
 * edge of the drawing IS the circle being guessed. Holes show the page.
 */

const n = (v: number) => Math.round(v * 100) / 100;
const at = (deg: number, r: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [n(Math.cos(a) * r), n(Math.sin(a) * r)];
};
const xy = (deg: number, r: number) => at(deg, r).join(" ");
const times = <T,>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i));

/** A slice of ring between two angles. */
const wedge = (from: number, to: number, inner: number, outer: number) =>
  `M${xy(from, inner)}L${xy(from, outer)}A${outer} ${outer} 0 0 1 ${xy(to, outer)}L${xy(to, inner)}A${inner} ${inner} 0 0 0 ${xy(from, inner)}Z`;

/** A closed wobbly ring, for icing. */
const wobble = (r: number, depth: number, bumps: number, phase = 0) => {
  const steps = bumps * 8;
  return (
    times(steps, (i) => {
      const deg = (i / steps) * 360;
      return `${i ? "L" : "M"}${xy(deg, r + depth * Math.sin(((deg * bumps) / 180) * Math.PI + phase))}`;
    }).join("") + "Z"
  );
};

const ART: Record<ThingId, () => ReactElement> = {
  record: () => (
    <>
      <circle r={100} fill="#1b1720" />
      {times(9, (i) => (
        <circle key={i} r={95 - i * 6} fill="none" stroke="#38303f" strokeWidth={i % 3 === 0 ? 1.8 : 0.9} />
      ))}
      <path d={wedge(24, 52, 40, 97)} fill="#fff" opacity={0.13} />
      <path d={wedge(204, 232, 40, 97)} fill="#fff" opacity={0.13} />
      <circle r={37} fill="#ffd23f" />
      <path d={wedge(90, 270, 0.1, 37)} fill="#ff5a36" />
      <circle r={29} fill="none" stroke="#1b1720" strokeWidth={1.4} />
      <path d="M-17 -12H17M-11 -18H11" stroke="#1b1720" strokeWidth={2.6} strokeLinecap="round" />
      <circle r={5} fill="var(--bg)" />
    </>
  ),

  orange: () => (
    <>
      <circle r={100} fill="#f27d16" />
      <circle r={92} fill="#fff1d0" />
      {times(10, (i) => (
        <g key={i} transform={`rotate(${i * 36})`}>
          <path
            d={`M${xy(18, 19)}L${xy(5.4, 80)}A80 80 0 0 1 ${xy(30.6, 80)}Z`}
            fill="#ff9f1c"
            stroke="#ff9f1c"
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path
            d={`M${xy(11, 74)}L${xy(13, 50)}M${xy(19, 80)}L${xy(18, 58)}M${xy(25, 70)}L${xy(22, 48)}`}
            stroke="#ffc45e"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        </g>
      ))}
      <circle r={7} fill="#fff1d0" />
    </>
  ),

  planet: () => (
    <>
      <clipPath id="planet-disc">
        <circle r={100} />
      </clipPath>
      <g clipPath="url(#planet-disc)">
        <rect x={-100} y={-100} width={200} height={200} fill="#f2a65e" />
        <path d="M-100 -100H100V-74C50 -66 10 -80 -40 -72S-100 -76 -100 -76Z" fill="#c9622f" />
        <path d="M-100 -58C-50 -64 0 -50 50 -58S100 -56 100 -56V-40C60 -34 20 -46 -30 -38S-100 -42 -100 -42Z" fill="#ffd9a3" />
        <path d="M-100 -24C-60 -30 -10 -16 40 -24S100 -22 100 -22V2C50 10 0 -4 -50 4S-100 0 -100 0Z" fill="#d9733a" />
        <path d="M-100 20C-50 14 10 28 60 20S100 22 100 22V34C60 40 10 28 -40 36S-100 34 -100 34Z" fill="#ffd9a3" />
        <path d="M-100 54C-40 48 20 62 100 52V72C40 80 -20 66 -100 74Z" fill="#c9622f" />
        <path d="M-100 86C-30 80 30 92 100 84V100H-100Z" fill="#a94a22" />
        <ellipse cx={42} cy={27} rx={27} ry={15} fill="#fff0d6" />
        <ellipse cx={42} cy={27} rx={21} ry={10.5} fill="#e2432a" />
        <path d="M30 27C36 21 50 21 54 27" fill="none" stroke="#ff8e63" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M30 -96A100 100 0 0 1 30 96A128 128 0 0 0 30 -96Z" fill="#4a1a12" opacity={0.28} />
      </g>
    </>
  ),

  cookie: () => (
    <>
      <circle r={100} fill="#a8672f" />
      <circle r={94} fill="#cf9150" />
      <circle cx={-6} cy={-8} r={80} fill="#dba263" />
      {(
        [
          [-46, -48, 15, 20],
          [8, -64, 12, -14],
          [56, -40, 16, 40],
          [-70, 4, 12, 0],
          [-24, -8, 14, 65],
          [30, -10, 12, 12],
          [72, 18, 11, -30],
          [-48, 46, 16, 30],
          [2, 38, 15, -20],
          [46, 58, 14, 50],
          [-8, 78, 11, 8],
        ] as const
      ).map(([x, y, s, turn], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <rect x={-s} y={-s * 0.82} width={s * 2} height={s * 1.64} rx={s * 0.55} fill="#3f2012" />
          <path d={`M${-s * 0.5} ${-s * 0.4}H${s * 0.25}`} stroke="#8a5434" strokeWidth={s * 0.26} strokeLinecap="round" />
        </g>
      ))}
      {(
        [
          [-20, -78],
          [32, -84],
          [84, -12],
          [-84, -26],
          [-80, 32],
          [18, 12],
          [-22, 24],
          [76, 44],
          [-28, 70],
          [24, 84],
          [-6, -34],
        ] as const
      ).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.2} fill="#a8672f" />
      ))}
    </>
  ),

  cymbal: () => (
    <>
      <circle r={100} fill="#e2a31f" />
      {[18, 108, 198, 288].map((a, i) => (
        <path key={a} d={wedge(a, a + (i % 2 ? 30 : 44), 24, 99)} fill="#ffd564" opacity={0.75} />
      ))}
      {times(8, (i) => (
        <circle key={i} r={94 - i * 8.6} fill="none" stroke="#b97c0d" strokeWidth={i % 2 ? 1 : 1.8} opacity={0.7} />
      ))}
      <circle r={25} fill="#c98a12" />
      <circle r={22} fill="#ffcf52" />
      <path d={wedge(300, 350, 10, 17)} fill="#fff3c9" />
      <circle r={5} fill="var(--bg)" />
    </>
  ),

  wheel: () => (
    <>
      <circle r={95} fill="none" stroke="#17130c" strokeWidth={10} />
      <circle r={86.5} fill="none" stroke="#f7f5ef" strokeWidth={7} />
      <circle r={82.5} fill="none" stroke="#17130c" strokeWidth={1.6} />
      {times(28, (i) => {
        const a = (i / 28) * 360;
        const [x1, y1] = at(a + (i % 2 ? 58 : -58), 9);
        const [x2, y2] = at(a, 82);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#17130c" strokeWidth={1.3} />;
      })}
      <g transform="rotate(128)">
        <rect x={-6} y={-62} width={12} height={24} rx={6} fill="#ff4b2b" />
      </g>
      <rect x={-2} y={-82} width={4} height={12} rx={2} fill="#17130c" />
      <circle r={13} fill="#17130c" />
      <circle r={7} fill="#f7f5ef" />
    </>
  ),

  donut: () => (
    <>
      <path
        d="M0 -100A100 100 0 0 1 0 100A100 100 0 0 1 0 -100ZM0 -30A30 30 0 0 0 0 30A30 30 0 0 0 0 -30Z"
        fillRule="evenodd"
        fill="#dd9a4c"
      />
      <path d={`${wobble(88, 4.5, 9)}${wobble(39, 3, 6, 1)}`} fillRule="evenodd" fill="#ff86bd" />
      <path d={wedge(292, 334, 72, 79)} fill="#ffd0e5" />
      {times(30, (i) => {
        const [x, y] = at(i * 47 + (i % 3) * 9, 50 + ((i * 17) % 30));
        return (
          <rect
            key={i}
            x={-5.5}
            y={-2}
            width={11}
            height={4}
            rx={2}
            fill={["#fff6d8", "#3ddbd9", "#ffd23f", "#6a3be0", "#ff5136"][i % 5]}
            transform={`translate(${x} ${y}) rotate(${(i * 71) % 180})`}
          />
        );
      })}
    </>
  ),

  melon: () => (
    <>
      <circle r={100} fill="#17753a" />
      <circle r={93} fill="#7cc65b" />
      <circle r={88} fill="#ecf8cf" />
      <circle r={82} fill="#ff4a5c" />
      <circle r={46} fill="#ff6876" />
      {times(18, (i) => {
        const outer = i % 2 === 0;
        return (
          <path
            key={i}
            d="M0 -7C4.6 -1 4.4 5 0 6.4C-4.4 5 -4.6 -1 0 -7Z"
            fill="#2b0d15"
            transform={`rotate(${i * 20 + 6}) translate(0 ${outer ? -66 : -44}) rotate(${outer ? 6 : -8})`}
          />
        );
      })}
    </>
  ),

  pizza: () => (
    <>
      <circle r={100} fill="#d5842f" />
      {times(12, (i) => {
        const [x, y] = at(i * 30 + 11, 93.5);
        return <circle key={i} cx={x} cy={y} r={i % 3 ? 3.4 : 5} fill="#a9581a" />;
      })}
      <circle r={87} fill="#c52d1b" />
      <path d={wobble(81, 2.4, 11)} fill="#ffcd45" />
      {(
        [
          [-34, -50],
          [22, -58],
          [58, -18],
          [-62, -4],
          [-12, -10],
          [34, 22],
          [-42, 42],
          [6, 58],
          [56, 46],
        ] as const
      ).map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={13.5} fill="#9f2417" />
          <circle r={11.5} fill="#e0452e" />
          <circle cx={-4} cy={-3} r={2} fill="#ffb08a" />
          <circle cx={4} cy={3.5} r={1.7} fill="#9f2417" />
        </g>
      ))}
      {(
        [
          [-2, -36, 20],
          [38, -36, 100],
          [-40, -22, 150],
          [10, 16, 60],
          [-20, 24, 10],
          [32, 66, 130],
          [-62, 24, 80],
        ] as const
      ).map(([x, y, turn], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M-11 0C-5 -8 6 -7 11 0C6 7 -5 8 -11 0Z" fill="#23813c" />
          <path d="M-8 0H8" stroke="#8fd06a" strokeWidth={1.4} />
        </g>
      ))}
    </>
  ),

  button: () => (
    <>
      <circle r={100} fill="#2448d8" />
      <circle r={93} fill="#3a63ff" />
      <circle r={76} fill="#2448d8" />
      <circle cy={2} r={71} fill="#4a72ff" />
      <path d={wedge(300, 345, 81, 88)} fill="#b9caff" />
      <path d="M-20 -20L20 20M20 -20L-20 20" stroke="#fff3dc" strokeWidth={9} />
      {[45, 135, 225, 315].map((a) => {
        const [x, y] = at(a, 31);
        return <circle key={a} cx={x} cy={y} r={11} fill="var(--bg)" stroke="#1b38ad" strokeWidth={3} />;
      })}
      <path d="M-22 -22L22 22M22 -22L-22 22" stroke="#fff3dc" strokeWidth={7} strokeLinecap="round" />
    </>
  ),

  stump: () => (
    <>
      <circle r={100} fill="#553317" />
      {times(22, (i) => (
        <path key={i} d={wedge(i * 16.36, i * 16.36 + 7, 91, 99)} fill="#76491f" />
      ))}
      <circle r={90} fill="#e6b87b" />
      {[82, 75, 65, 59, 48, 41, 31, 24, 13].map((r, i) => (
        <ellipse
          key={r}
          rx={r}
          ry={r - 2.4}
          cx={i % 2 ? 1 : -1}
          fill={i === 8 ? "#c48b4c" : "none"}
          stroke="#b67a3c"
          strokeWidth={i % 3 ? 1.6 : 3}
          transform={`rotate(${i * 34})`}
        />
      ))}
      <path d={`M${xy(62, 20)}L${xy(66, 88)}L${xy(70, 88)}Z`} fill="#553317" />
      <path d={`M${xy(214, 34)}L${xy(212, 88)}L${xy(216, 88)}Z`} fill="#553317" />
    </>
  ),

  moon: () => (
    <>
      <clipPath id="moon-disc">
        <circle r={100} />
      </clipPath>
      <circle r={100} fill="#f6ecca" />
      <g clipPath="url(#moon-disc)">
        <path d="M-72 -52C-40 -84 6 -70 2 -40C0 -18 -34 -24 -48 -6C-64 12 -92 -28 -72 -52Z" fill="#dccd9d" />
        <path d="M14 20C40 2 74 14 70 42C66 66 30 66 16 54C4 44 0 30 14 20Z" fill="#dccd9d" />
        <path d="M-52 48C-34 36 -14 48 -22 66C-30 80 -62 70 -52 48Z" fill="#dccd9d" />
        {(
          [
            [44, -46, 15],
            [70, -14, 8],
            [-14, 6, 10],
            [-68, 22, 9],
            [-30, -56, 7],
            [40, 38, 9],
            [2, 78, 11],
            [22, -78, 7],
            [-2, -24, 5],
            [54, 72, 7],
          ] as const
        ).map(([x, y, r], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill="#bfae78" />
            <circle cx={x + r * 0.16} cy={y + r * 0.2} r={r * 0.8} fill="#e9dcb0" />
          </g>
        ))}
        <path d="M22 -98A100 100 0 0 1 22 98A132 132 0 0 0 22 -98Z" fill="#8d7c4e" opacity={0.34} />
      </g>
    </>
  ),

  porthole: () => (
    <>
      <circle r={100} fill="#d8962a" />
      <circle r={96} fill="none" stroke="#f7cf72" strokeWidth={3} />
      {times(8, (i) => {
        const [x, y] = at(i * 45 + 22.5, 86);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 31})`}>
            <circle r={6} fill="#8a560f" />
            <path d="M-4 0H4" stroke="#f0bd58" strokeWidth={2} />
          </g>
        );
      })}
      <circle r={74} fill="#8a560f" />
      <clipPath id="porthole-glass">
        <circle r={69} />
      </clipPath>
      <g clipPath="url(#porthole-glass)">
        <rect x={-70} y={-70} width={140} height={140} fill="#bfeaff" />
        <circle cx={32} cy={-36} r={12} fill="#fff3bf" />
        <path d="M-70 -8C-52 -18 -44 2 -26 -8S0 2 18 -8S44 2 70 -8V70H-70Z" fill="#2b93d6" />
        <path d="M-70 22C-50 12 -40 32 -20 22S8 32 26 22S50 32 70 22V70H-70Z" fill="#1464a8" />
        <g transform="translate(-14 40) rotate(-8)">
          <path d="M-20 0C-10 -14 12 -13 22 0C12 13 -10 14 -20 0ZM-16 0L-32 -11V11Z" fill="#ff8a3d" />
          <path d="M2 -10C-3 -3 -3 3 2 10" fill="none" stroke="#fff3dc" strokeWidth={4} />
          <circle cx={13} cy={-3} r={2.4} fill="#1d1450" />
        </g>
        <circle cx={16} cy={18} r={3} fill="#d5f1ff" />
        <circle cx={22} cy={8} r={2} fill="#d5f1ff" />
        <path d="M-52 -30A62 62 0 0 1 -22 -58" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      </g>
    </>
  ),

  clock: () => (
    <>
      <circle r={100} fill="#1c1a3a" />
      <circle r={89} fill="#fff7e3" />
      {times(12, (i) => (
        <path
          key={i}
          d={`M${xy(i * 30, i % 3 ? 74 : 68)}L${xy(i * 30, 81)}`}
          stroke="#1c1a3a"
          strokeWidth={i % 3 ? 4 : 7}
          strokeLinecap="round"
        />
      ))}
      <path d={`M0 0L${xy(306, 40)}`} stroke="#1c1a3a" strokeWidth={9} strokeLinecap="round" />
      <path d={`M0 0L${xy(48, 62)}`} stroke="#1c1a3a" strokeWidth={6.5} strokeLinecap="round" />
      <path d={`M${xy(12, 18)}L${xy(192, 66)}`} stroke="#ff4b35" strokeWidth={2.6} strokeLinecap="round" />
      <circle r={8} fill="#ff4b35" />
    </>
  ),
};

export function ThingArt({ id }: { id: ThingId }) {
  return ART[id]();
}
