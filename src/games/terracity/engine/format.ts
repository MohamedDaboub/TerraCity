const frInt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const frTwoDec = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const frOneDec = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

const SUFFIXES: readonly { value: number; suffix: string }[] = [
  { value: 1e18, suffix: 'Qi' },
  { value: 1e15, suffix: 'Qa' },
  { value: 1e12, suffix: 'T' },
  { value: 1e9, suffix: 'Md' },
  { value: 1e6, suffix: 'M' },
  { value: 1e3, suffix: 'K' },
];

/**
 * Formatage professionnel des grands nombres jusqu'aux Quintillions :
 * `1,25 K $`, `45,80 M $`, `3,20 Md $`, `1,00 T $`, `12,40 Qa $`, `5,60 Qi $`.
 */
export function formatMoney(value: number, compact = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';

  if (!compact || abs < 1_000) {
    return `${sign}${frInt.format(Math.floor(abs))} $`;
  }

  for (const tier of SUFFIXES) {
    if (abs >= tier.value) {
      const scaled = abs / tier.value;
      const formatted = scaled >= 100 ? frOneDec.format(scaled) : frTwoDec.format(scaled);
      return `${sign}${formatted} ${tier.suffix} $`;
    }
  }

  return `${sign}${frInt.format(Math.floor(abs))} $`;
}

export function formatRate(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe < 100) {
    return `${frOneDec.format(safe)} $/s`;
  }
  return `${formatMoney(safe)}/s`;
}

export function formatMultiplier(value: number): string {
  const safe = Number.isFinite(value) ? value : 1;
  if (safe >= 1000) return `×${frInt.format(Math.round(safe))}`;
  if (safe >= 100) return `×${frInt.format(Math.round(safe))}`;
  return `×${frOneDec.format(safe)}`;
}

export function formatPopulation(value: number): string {
  return frInt.format(Math.max(0, Math.floor(value)));
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    return `${h}h${String(m).padStart(2, '0')}`;
  }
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
