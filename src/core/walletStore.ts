import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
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
          reason: 'Cadeau de bienvenue du Hub',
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
              reason: 'Réinitialisation du portefeuille',
              timestamp: Date.now(),
            },
          ],
        }),
    }),
    {
      name: HUB_WALLET_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);
