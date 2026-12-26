export function dhakaDeadlinePlusDays(days: number): string {
  const now = new Date()
  const target = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
  return target.toISOString()
}

export function hoursUntil(iso: string): number {
  return (new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60)
}

export function formatCountdown(iso: string, tz: string): string {
  const h = hoursUntil(iso)
  if (h < 0) return `Overdue by ${Math.abs(Math.floor(h))}h (${tz})`
  if (h < 72) return `${Math.floor(h)}h remaining (${tz})`
  return `${Math.floor(h / 24)}d remaining (${tz})`
}