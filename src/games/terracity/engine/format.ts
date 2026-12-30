import { language, tr } from '@/i18n';
const integer = new Intl.NumberFormat(tr("fr-FR"), { maximumFractionDigits: 0 });
const twoDecimals = new Intl.NumberFormat(tr("fr-FR"), {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const oneDecimal = new Intl.NumberFormat(tr("fr-FR"), {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

const SUFFIXES: readonly { value: number; suffix: string }[] = [
  { value: 1e18, suffix: 'Qi' },
  { value: 1e15, suffix: 'Qa' },
  { value: 1e12, suffix: 'T' },
  { value: 1e9, suffix: tr("Md") },
  { value: 1e6, suffix: 'M' },
  { value: 1e3, suffix: 'K' },
];

/**
 * Formatage professionnel des grands nombres jusqu'aux Quintillions :
 * `1,25 K $`, `45,80 M $`, `3,20 Md $`, `1,00 T $`, `12,40 Qa $`, `5,60 Qi $`.
 */
function numeric(value: string) {
  // Isoler le nombre, le suffixe et le signe monétaire dans les phrases RTL.
  return language === 'ar' ? '\u2066' + value + '\u2069' : value;
}

export function formatMoney(value: number, compact = true): string {
  return numeric(money(value, compact));
}

function money(value: number, compact: boolean): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if(compact && abs>=1e21) {
    const n=twoDecimals.format(abs/10**Math.floor(Math.log10(abs)))+'e'+Math.floor(Math.log10(abs));
    return language==='en'?sign+'$'+n:sign+n+' $';
  }

  if (language === 'en') {
    const unit = compact && SUFFIXES.find(tier => abs >= tier.value);
    if (!unit) return sign + '$' + integer.format(Math.floor(abs));
    const scaled = abs / unit.value;
    return sign + '$' + (scaled >= 100 ? oneDecimal : twoDecimals).format(scaled) + unit.suffix;
  }
  if (!compact || abs < 1_000) {
    return `${sign}${integer.format(Math.floor(abs))} $`;
  }

  for (const tier of SUFFIXES) {
    if (abs >= tier.value) {
      const scaled = abs / tier.value;
      const formatted = scaled >= 100 ? oneDecimal.format(scaled) : twoDecimals.format(scaled);
      return `${sign}${formatted} ${tier.suffix} $`;
    }
  }

  return `${sign}${integer.format(Math.floor(abs))} $`;
}

export function formatRate(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe < 100) {
    return numeric(tr("{} $/s", oneDecimal.format(safe)));
  }
  return numeric(tr("{}/s", money(safe, true)));
}

export function formatMultiplier(value: number): string {
  const safe = Number.isFinite(value) ? value : 1;
  if(safe>=1e6)return numeric('×'+safe.toExponential(2));
  if (safe >= 1000) return numeric(`×${integer.format(Math.round(safe))}`);
  if (safe >= 100) return numeric(`×${integer.format(Math.round(safe))}`);
  return numeric(`×${oneDecimal.format(safe)}`);
}

export function formatPopulation(value: number): string {
  return integer.format(Math.max(0, Math.floor(value)));
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    return tr("{}h{}", h, String(m).padStart(2, '0'));
  }
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationFr(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe < 60) return tr("{} s", safe);
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hours === 0) return tr("{} min", mins);
  if (mins === 0) return tr("{} h", hours);
  return tr("{} h {} min", hours, String(mins).padStart(2, '0'));
}
