import { tr } from '@/i18n';
import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { exportSave, previewSave, importSave, MAX_TRANSFER_SIZE } from '../engine/transfer';
import { formatMoney } from '../engine/format';
import { getMapDefinition } from '../maps/mapsRegistry';

async function download() {
  const { json, code } = exportSave();
  const name = 'TerraCity-' + Date.now() + '.terracity.json';
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const { uri } = await Filesystem.writeFile({ path: name, data: code, directory: Directory.Cache });
    await Share.share({ title: tr("Sauvegarde TerraCity"), files: [uri] });
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function Transfer({ onImported }: { onImported: () => void }) {
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<ReturnType<typeof previewSave> | null>(null);
  const [message, setMessage] = useState('');
  function change(value: string) {
    setText(value);
    setPreview(null);
    setMessage('');
  }
  async function run(fn: () => unknown) {
    setMessage('');
    try {
      await fn();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : tr("Opération impossible."));
    }
  }
  function check(value: string) {
    change(value);
    setPreview(previewSave(value));
  }
  return (
    <>
      <section className="panel space-y-3">
        <h2>{tr("Exporter ma partie")}</h2>
        <button
          className="action w-full"
          onClick={() =>
            run(async () => {
              const { code } = exportSave();
              change(code);
              try {
                await navigator.clipboard.writeText(code);
                setMessage(tr("Code copié."));
              } catch {
                setMessage(tr("Sélectionnez le code ci-dessous pour le copier."));
              }
            })
          }
        >
          {tr("Copier le code de sauvegarde")}
        </button>
        <button className="action gold w-full" onClick={() => run(download)}>
          {tr("Télécharger en fichier (.terracity.json)")}
        </button>
      </section>
      <section className="panel space-y-3">
        <h2>{tr("Importer une partie")}</h2>
        <textarea dir="ltr"
          className="w-full p-3 border rounded-xl text-sm"
          aria-label={tr("Code de sauvegarde")}
          placeholder={tr("Collez votre code ici")}
          value={text}
          onChange={(e) => change(e.target.value)}
          maxLength={MAX_TRANSFER_SIZE}
        />
        <div className="row">
          <button className="action flex-1" disabled={!text.trim()} onClick={() => run(() => check(text))}>
            {tr("Vérifier")}
          </button>
          <label className="action gold flex-1 cursor-pointer relative">
            {tr("Fichier JSON")}
            <input
              aria-label={tr("Importer un fichier JSON")}
              type="file"
              accept=".json,application/json"
              className="absolute inset-0 w-full opacity-0"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                change('');
                void run(async () => {
                  if (f.size > MAX_TRANSFER_SIZE) throw Error(tr("Fichier trop volumineux."));
                  check(await f.text());
                });
              }}
            />
          </label>
        </div>
        <p role="status">{message}</p>
      </section>
      {preview && (
        <section className="feature space-y-3">
          <h2>{tr("Sauvegarde détectée")}</h2>
          <p>{tr("Terre ·")} {getMapDefinition(preview.city.activeMapId).name}</p>
          <strong>
            {formatMoney(preview.city.budget)} · {preview.city.totalShares} {tr("actions ·")} {preview.wallet.coins}{' '}
            {tr("pièces")}
          </strong>
          <p>{tr("Remplacer la partie actuelle et son portefeuille ? Cette opération est définitive.")}</p>
          <div className="row">
            <button className="action flex-1" onClick={() => change('')}>
              {tr("Annuler")}
            </button>
            <button
              className="action gold flex-1"
              onClick={() =>
                run(() => {
                  importSave(text);
                  onImported();
                })
              }
            >
              {tr("Remplacer")}
            </button>
          </div>
        </section>
      )}
    </>
  );
}
