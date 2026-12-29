import { tr } from '@/i18n';
import { GameIcon } from './components/BuildingThumbnail';
import { Play, X } from 'lucide-react';
import { formatMoney, formatTimer } from '../engine/format';
import { useCityStore } from '../store/useCityStore';

/**
 * Bouton flottant « Investisseur VIP (Hélicoptère) » qui apparaît sur la carte
 * toutes les 3 à 4 min de jeu actif pendant 45 s (+15 min de revenus contre 1 pub).
 */
export function VipOfferButton() {
  const vipOffer = useCityStore((s) => s.vipOffer);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const acceptVipOffer = useCityStore((s) => s.acceptVipOffer);
  const dismissVipOffer = useCityStore((s) => s.dismissVipOffer);

  if (!vipOffer) return null;

  return (
    <div className="animate-pop-in pointer-events-auto absolute bottom-3 start-3 z-20 feature">
      <div className="row">
        <GameIcon name="coin" />
        <div>
          <b>{tr("Investisseur VIP")}</b>
          <p>{tr("+15 min ·")} {formatTimer(vipOffer.remainingSec)}</p>
        </div>
        <button
          className="w-10 h-11 grid place-items-center"
          onClick={dismissVipOffer}
          aria-label={tr("Fermer l’offre VIP")}
        >
          <X size={20} />
        </button>
      </div>
      <button
        className="action gold w-full mt-2"
        disabled={isAdLoading}
        onClick={() => void acceptVipOffer()}
      >
        <Play size={16} />+{formatMoney(vipOffer.cashAmount)} {tr("· Pub")}
      </button>
    </div>
  );
}
