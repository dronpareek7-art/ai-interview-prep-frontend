import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";

// Progress ring whose arc and number count up smoothly to `value` (0-100)
export default function Ring({
  value = 0,
  size = 96,
  stroke = 9,
  track = "#e3ece7",
  color = "var(--sun)",
  label,
  children,
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const from = useRef(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const a = animate(from.current, value, {
      duration: 0.9,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => {
        from.current = v;
        setN(v);
      },
    });
    return () => a.stop();
  }, [value]);
  return (
    <div className="ring-wrap" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(value)}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - n / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <b>{children ?? `${Math.round(n)}%`}</b>
    </div>
  );
}
