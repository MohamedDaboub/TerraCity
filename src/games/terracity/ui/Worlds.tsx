import { tr } from '@/i18n';
import { worlds } from '../worlds/worldsRegistry';
import { Lock } from 'lucide-react';
export function Worlds({ play }: { play: () => void }) {
  return (
    <>
      {worlds.map((w, i) => (
        <article className="panel world" key={w.id}>
          <div className="worldscape" style={{ backgroundPosition: 'center ' + i * 50 + '%' }} />
          <div className="row">
            <div>
              <p className="sub">
                {tr("Monde")} {i + 1} · v{w.version}
              </p>
              <h2>
                {w.name} · {w.title}
              </h2>
            </div>
          </div>
          <p className="my-2">{w.theme}</p>
          {w.available ? (
            <button className="action gold w-full" onClick={play}>
              {tr("Jouer · Disponible")}
            </button>
          ) : (
            <>
              <div className="row">
                <Lock size={15} />
                {tr("Bientôt disponible")}
              </div>
              <p className="sub">{w.unlock}</p>
            </>
          )}
        </article>
      ))}
    </>
  );
}
