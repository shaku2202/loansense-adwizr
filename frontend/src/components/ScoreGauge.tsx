import { scoreLabel } from "@/lib/loan";

// Each band gets an equal slice of the dial, so the narrow middle bands stay readable.
const BANDS = [
  { from: 300, to: 650, stroke: "stroke-rose-500", text: "fill-rose-600 dark:fill-rose-400" },
  { from: 650, to: 700, stroke: "stroke-amber-500", text: "fill-amber-600 dark:fill-amber-400" },
  { from: 700, to: 750, stroke: "stroke-sky-500", text: "fill-sky-600 dark:fill-sky-400" },
  { from: 750, to: 900, stroke: "stroke-emerald-500", text: "fill-emerald-600 dark:fill-emerald-400" },
];

const CENTER_X = 130;
const CENTER_Y = 130;
const RADIUS = 96;

const bandIndex = (score: number) => Math.max(0, BANDS.findLastIndex((band) => score >= band.from));

/** Position of a score on the dial, from 0 (far left) to 1 (far right). */
export const gaugeFraction = (score: number) => {
  const clamped = Math.min(Math.max(score, BANDS[0].from), BANDS[BANDS.length - 1].to);
  const index = bandIndex(clamped);
  const { from, to } = BANDS[index];
  return (index + (clamped - from) / (to - from)) / BANDS.length;
};

const pointAt = (fraction: number, radius: number) => {
  const angle = Math.PI * (1 - fraction);
  return [CENTER_X + radius * Math.cos(angle), CENTER_Y - radius * Math.sin(angle)].map((value) => value.toFixed(2));
};

const arc = (start: number, end: number) =>
  `M ${pointAt(start, RADIUS).join(" ")} A ${RADIUS} ${RADIUS} 0 0 1 ${pointAt(end, RADIUS).join(" ")}`;

/** Speedometer view of a credit score. */
export default function ScoreGauge({ score }: Readonly<{ score: number }>) {
  const active = bandIndex(score);
  const rotation = gaugeFraction(score) * 180 - 90;

  return (
    <svg viewBox="0 0 260 196" className="mx-auto w-full max-w-xs" role="img" aria-label={`Credit score ${score} out of 900, ${scoreLabel(score)}`}>
      {BANDS.map((band, index) => (
        <path
          key={band.from}
          d={arc(index / 4 + 0.006, (index + 1) / 4 - 0.006)}
          fill="none"
          strokeWidth={index === active ? 26 : 20}
          className={`${band.stroke} ${index === active ? "" : "opacity-35"}`}
        />
      ))}
      {[300, 650, 700, 750, 900].map((mark, index) => {
        const [x, y] = pointAt(index / 4, RADIUS + 24);
        return (
          <text key={mark} x={x} y={index === 0 || index === 4 ? CENTER_Y + 18 : y} textAnchor="middle" className="fill-muted text-[11px] font-bold">
            {mark}
          </text>
        );
      })}
      <g className="transition-transform duration-500 ease-out" style={{ transform: `rotate(${rotation}deg)`, transformOrigin: `${CENTER_X}px ${CENTER_Y}px` }}>
        <path d={`M ${CENTER_X - 5} ${CENTER_Y} L ${CENTER_X} ${CENTER_Y - RADIUS + 16} L ${CENTER_X + 5} ${CENTER_Y} Z`} className="fill-foreground" />
      </g>
      <circle cx={CENTER_X} cy={CENTER_Y} r="9" className="fill-surface stroke-foreground" strokeWidth="5" />
      <text x={CENTER_X} y="168" textAnchor="middle" className="fill-foreground text-[30px] font-extrabold">
        {score}
      </text>
      <text x={CENTER_X} y="188" textAnchor="middle" className={`text-[13px] font-bold ${BANDS[active].text}`}>
        {scoreLabel(score)}
      </text>
    </svg>
  );
}
