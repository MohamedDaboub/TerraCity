const frNumber = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const frOneDecimal = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

export function formatMoney(value: number, compact = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';

  if (!compact || abs < 10_000) {
    return `${sign}${frNumber.format(Math.floor(abs))} $`;
  }
  if (abs < 1_000_000) {
    return `${sign}${frOneDecimal.format(abs / 1_000)} k$`;
  }
  if (abs < 1_000_000_000) {
    return `${sign}${frOneDecimal.format(abs / 1_000_000)} M$`;
  }
  if (abs < 1_000_000_000_000) {
    return `${sign}${frOneDecimal.format(abs / 1_000_000_000)} Md$`;
  }
  return `${sign}${frOneDecimal.format(abs / 1_000_000_000_000)} T$`;
}

export function formatRate(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe < 100) {
    return `${frOneDecimal.format(safe)} $/s`;
  }
  return `${formatMoney(safe)}/s`;
}

export function formatMultiplier(value: number): string {
  const safe = Number.isFinite(value) ? value : 1;
  if (safe >= 100) return `×${frNumber.format(Math.round(safe))}`;
  return `×${frOneDecimal.format(safe)}`;
}

export function formatPopulation(value: number): string {
  return frNumber.format(Math.max(0, Math.floor(value)));
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationFr(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe < 60) return `${safe} s`;
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} h`;
  return `${hours} h ${String(mins).padStart(2, '0')} min`;
}
