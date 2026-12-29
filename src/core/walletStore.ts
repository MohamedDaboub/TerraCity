import { tr } from '@/i18n';
import { readSignedStorage, writeSignedStorage } from './security/antiCheat';
import { create } from 'zustand';
import { persist, type StorageValue } from 'zustand/middleware';
import type { WalletTransaction } from './types';

export const HUB_WALLET_STORAGE_KEY = 'terracite_hub_wallet_v1';
const MAX_HISTORY = 25;

interface WalletState {
  coins: number;
  lifetimeEarned: number;
  transactions: WalletTransaction[];
  addCoins: (amount: number, reason: string) => number;
  spendCoins: (amount: number, reason: string) => boolean;
  canAfford: (amount: number) => boolean;
  resetWallet: () => void;
}

function makeTxId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Portefeuille commun du Hub partagé entre tous les jeux (`src/games/*`).
 * Persisté automatiquement dans `localStorage`.
 *
 * TODO(CODEX): Ajouter une synchronisation cloud optionnelle (Firebase / Supabase)
 * si un compte joueur est ajouté en Phase 2, tout en gardant localStorage en cache.
 */
export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      coins: 25,
      lifetimeEarned: 25,
      transactions: [
        {
          id: 'welcome-bonus',
          delta: 25,
          reason: tr("Cadeau de bienvenue du Hub"),
          timestamp: Date.now(),
        },
      ],

      addCoins: (amount, reason) => {
        const clean = Math.max(0, Math.floor(amount));
        if (clean <= 0) return get().coins;

        set((state) => ({
          coins: state.coins + clean,
          lifetimeEarned: state.lifetimeEarned + clean,
          transactions: [
            { id: makeTxId(), delta: clean, reason, timestamp: Date.now() },
            ...state.transactions,
          ].slice(0, MAX_HISTORY),
        }));
        return get().coins;
      },

      spendCoins: (amount, reason) => {
        const clean = Math.max(0, Math.floor(amount));
        if (clean <= 0) return true;
        if (get().coins < clean) return false;

        set((state) => ({
          coins: state.coins - clean,
          transactions: [
            { id: makeTxId(), delta: -clean, reason, timestamp: Date.now() },
            ...state.transactions,
          ].slice(0, MAX_HISTORY),
        }));
        return true;
      },

      canAfford: (amount) => get().coins >= Math.max(0, Math.floor(amount)),

      resetWallet: () =>
        set({
          coins: 25,
          lifetimeEarned: 25,
          transactions: [
            {
              id: 'welcome-bonus',
              delta: 25,
              reason: tr("Réinitialisation du portefeuille"),
              timestamp: Date.now(),
            },
          ],
        }),
    }),
    {
      name: HUB_WALLET_STORAGE_KEY,
      partialize: ({ coins, transactions, lifetimeEarned }) => ({ coins, transactions, lifetimeEarned }),
      storage: {
        getItem(name) {
          type Snapshot = StorageValue<Pick<WalletState, 'coins' | 'transactions' | 'lifetimeEarned'>>;
          const backup = name + '_backup';
          const signed = readSignedStorage<Snapshot>(name, backup);
          if (signed.payload) return signed.payload;
          try {
            // Le portefeuille v1 était un objet Zustand sans enveloppe.
            if (localStorage.getItem(name + '_integrity')) return null;
            const old = JSON.parse(localStorage.getItem(name) ?? 'null') as Snapshot | null;
            if (!old || old.version !== 1) return null;
            const { coins, lifetimeEarned, transactions } = old.state;
            if (!Number.isSafeInteger(coins) || coins < 0 || !Number.isSafeInteger(lifetimeEarned)
                || lifetimeEarned < coins || !Array.isArray(transactions)) return null;
            const snapshot = { state: { coins, lifetimeEarned, transactions }, version: 1 };
            writeSignedStorage(name, backup, 1, snapshot);
            return snapshot;
          } catch { return null; }
        },
        setItem: (key, value) => writeSignedStorage(key, key + '_backup', 1, value),
        removeItem(key) {
          localStorage.removeItem(key);
          localStorage.removeItem(key + '_backup');
        },
      },
      version: 1,
    }
  )
);
