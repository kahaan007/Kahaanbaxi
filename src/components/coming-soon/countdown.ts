export type CountdownUnit = { label: "Days" | "Hours" | "Minutes"; value: string };

const pad = (n: number) => String(n).padStart(2, "0");

export function countdownUnits(targetIso: string, now: number | null): CountdownUnit[] {
  if (now === null) {
    return [
      { label: "Days", value: "--" },
      { label: "Hours", value: "--" },
      { label: "Minutes", value: "--" },
    ];
  }
  const seconds = Math.max(0, Math.floor((new Date(targetIso).getTime() - now) / 1000));
  return [
    { label: "Days", value: pad(Math.floor(seconds / 86_400)) },
    { label: "Hours", value: pad(Math.floor(seconds / 3_600) % 24) },
    { label: "Minutes", value: pad(Math.floor(seconds / 60) % 60) },
  ];
}
