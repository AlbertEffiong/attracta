"use client";

import { useEffect, useState } from "react";

function getTarget() {
  const fixed = new Date("2026-12-24T23:59:59+01:00").getTime();
  if (fixed > Date.now()) return fixed;
  return Date.now() + 7 * 24 * 60 * 60 * 1000;
}

function getRemaining(target) {
  const distance = Math.max(0, target - Date.now());
  return {
    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
    hours: Math.floor((distance / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((distance / (1000 * 60)) % 60),
    seconds: Math.floor((distance / 1000) % 60)
  };
}

const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" }
];

export default function Countdown() {
  const [target] = useState(getTarget);
  const [time, setTime] = useState(null);

  useEffect(() => {
    const tick = () => setTime(getRemaining(target));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  return (
    <div className="countdown" aria-label="Private sale countdown">
      {UNITS.map((unit) => (
        <div className="countdown__unit" key={unit.key}>
          <span className="countdown__value">
            {time ? String(time[unit.key]).padStart(2, "0") : "—"}
          </span>
          <span className="countdown__label">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
