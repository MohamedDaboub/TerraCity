import { useCityStore } from '../store/useCityStore';

const TONE_CLASS = {
  cash: 'text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]',
  hub: 'text-sky-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]',
  defense: 'text-emerald-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]',
  rp: 'text-violet-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]',
  alert: 'text-rose-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]',
} as const;

export function FloatingTexts() {
  const floatingGains = useCityStore((s) => s.floatingGains);
  const removeFloatingGain = useCityStore((s) => s.removeFloatingGain);

  if (floatingGains.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {floatingGains.map((item) => (
        <span
          key={item.id}
          onAnimationEnd={() => removeFloatingGain(item.id)}
          style={{ left: `${item.x}%`, top: `${item.y}%` }}
          className={`animate-float-up font-display tabular-nums absolute whitespace-nowrap text-sm font-extrabold ${TONE_CLASS[item.tone]}`}
        >
          {item.text}
        </span>
      ))}
    </div>
  );
}
