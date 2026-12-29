import { afterEach, expect, it, vi } from 'vitest';
import en from '@/i18n/en.json';
import ar from '@/i18n/ar.json';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('keeps the translation keys and placeholders in sync', () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(ar).sort());
  for (const dict of [en, ar]) {
    for (const [key, value] of Object.entries(dict)) {
      expect(value.trim(), key).not.toBe('');
      expect(value.split('{}').length, key).toBe(key.split('{}').length);
    }
  }
});

it.each([
  ['fr','Jouer','Quartiers Résidentiels','ltr'],
  ['en','Play','Residential Districts','ltr'],
  ['ar','العب','الأحياء السكنية','rtl'],
  ['invalid','Jouer','Quartiers Résidentiels','ltr']
])('loads %s before game definitions', async (code, play, name, dir) => {
  const root = { lang: '', dir: '' };
  vi.stubGlobal('localStorage', { getItem: () => code });
  vi.stubGlobal('document', { documentElement: root });
  const { tr } = await import('@/i18n');
  expect(root.dir).toBe(dir);
  expect(tr('Jouer')).toBe(play);
  expect(tr('Niv. {}', 42)).toContain('42');
  const { BUILDINGS } = await import('@games/terracity/config/buildings');
  expect(BUILDINGS.residential.name).toBe(name);
  const {formatMoney} = await import('@games/terracity/engine/format');
  if (code === 'en') expect(formatMoney(1800)).toBe('$1.80K');
  if (code === 'ar') expect(formatMoney(1800)).toBe('\u20661.80 K $\u2069');

});