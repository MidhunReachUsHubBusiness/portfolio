import { useId } from "react";
export const expressions = {
  idle: [0, 0, 0.04, 0, 0],
  name: [-0.14, 0.28, 0.08, 0.16, 0],
  email: [0.16, 0.06, 0.025, -0.13, 0.04],
  subject: [-0.24, 0.14, -0.015, 0.03, 0.12],
  message: [0.08, 0.12, 0.055, 0.22, -0.08],
  sad: [-0.17, 0, -0.1, 0.35, -0.1],
  angry: [0.04, 0, -0.045, 0.22, 0.1],
  puzzled: [0.28, -0.19, -0.015, -0.12, 0.04],
  happy: [-0.08, 0, 0.15, -0.15, 0.16],
} as const;
export type Mood = keyof typeof expressions;
export type ActorProps = { mood: Mood; motion: boolean; beat: number };
export function EmberIcon({ mood }: { mood: Mood }) {
  const id = useId();
  const [roll, , smile] = expressions[mood];
  return (
    <svg className="emberIcon" viewBox="-120 -120 240 240">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#ffcd48" />
          <stop offset=".7" stopColor="#fc3a18" />
          <stop offset="1" stopColor="#c50a24" />
        </linearGradient>
      </defs>
      <ellipse cy="92" rx="54" ry="7" fill="#b40b1a" opacity=".18" />
      {[-1, 1].map((s) => (
        <g key={s} className={s === 1 ? "stepA" : "stepB"}>
          <path
            d={`M${s * 14} 68 l${s * 10} 20`}
            stroke="#351821"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <ellipse cx={s * 25} cy="89" rx="14" ry="9" fill="#ff401f" />
        </g>
      ))}
      <ellipse cy="51" rx="39" ry="40" fill="#292433" />
      <g transform={`rotate(${-roll * 35})`}>
        <path
          fill={`url(#${id})`}
          d="M-64 4Q-88-19-74-87L-36-58Q-25-99 9-110Q-3-87 35-59L74-87Q88-19 64 4Q0 76-64 4"
        />
        <ellipse cy="-12" rx="61" ry="43" fill="#241825" />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 28} -15)`}>
            <ellipse rx="9" ry={mood === "happy" ? 3 : 14} fill="#ffcf57" />
            <path
              d={`M${-s * 12} -22 L${s * 12} ${mood === "angry" ? -33 : mood === "sad" ? -11 : -23}`}
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path
          d={`M-12 5 Q0 ${5 + smile * 155} 12 5`}
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M-32 31Q0 46 32 31"
        fill="none"
        stroke="#ff4322"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {[-1, 1].map((s) => (
        <g key={s} className={s === 1 ? "stepB" : "stepA"}>
          <path
            d={`M${s * 29} 37 l${s * 14} 21`}
            stroke="#36192a"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <circle cx={s * 43} cy="59" r="11" fill="#ff6924" />
        </g>
      ))}
      <circle cy="46" r="7" fill="#ffc05c" />
    </svg>
  );
}
