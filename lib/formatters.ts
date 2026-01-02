export function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}s ${m}dk`;
}

export function calculateSleepEfficiency(
  totalSleep: number,
  timeInBed: number
): number {
  if (timeInBed === 0) return 0;
  return Math.round((totalSleep / timeInBed) * 100);
}
