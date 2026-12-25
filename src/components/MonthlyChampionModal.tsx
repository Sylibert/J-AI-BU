import React, { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';

interface MonthlyChampionModalProps {
  winners: string[];
  topCount: number;
  monthLabel: string;
  onClose: () => void;
}

export function MonthlyChampionModal({
  winners,
  topCount,
  monthLabel,
  onClose,
}: MonthlyChampionModalProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (winners.length > 0) {
      const raf = window.requestAnimationFrame(() => {
        setIsVisible(true);
      });
      return () => window.cancelAnimationFrame(raf);
    } else {
      setIsVisible(false);
    }
  }, [winners]);

  if (winners.length === 0) return null;

  const isTie = winners.length > 1;
  const formattedWinners =
    winners.length === 1
      ? winners[0]
      : `${winners.slice(0, -1).join(', ')} & ${winners[winners.length - 1]}`;

  const handleClose = () => {
    setIsVisible(false);
    window.setTimeout(() => {
      onClose();
    }, 220);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="champion-modal-title"
      onClick={handleClose}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center px-6 bg-black/65 transition-opacity duration-250 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: isVisible ? 'scale(1)' : 'scale(0.8)',
          transition:
            'transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease-out',
        }}
        className="w-full max-w-[350px] rounded-[28px] bg-[#141417] text-[#F5F5F7] border border-white/12 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] flex flex-col items-center text-center"
      >
        <div className="relative flex items-center justify-center mb-5 mt-1">
          <div
            className="absolute w-28 h-28 rounded-full blur-2xl animate-pulse pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(255,214,10,0.6) 0%, rgba(255,214,10,0) 72%)',
            }}
          />
          <div className="relative w-20 h-20 rounded-[24px] bg-gradient-to-br from-[#FFE55C] via-[#FFD60A] to-[#D99B00] flex items-center justify-center shadow-[0_0_32px_rgba(255,214,10,0.45)] ring-2 ring-[#FFD60A]/60 animate-bounce">
            <Crown className="w-10 h-10 text-[#111111] stroke-[2.3]" />
          </div>
        </div>

        <span
          id="champion-modal-title"
          className="text-[11px] font-extrabold uppercase tracking-[1.8px] text-white/75 mb-1.5"
        >
          {isTie ? 'CHAMPIONS DE' : 'CHAMPION DE'} {monthLabel}
        </span>

        <h2 className="text-[26px] font-extrabold text-[#FFD60A] leading-tight mb-2 break-words max-w-full">
          {formattedWinners}
        </h2>

        <p className="text-[13.5px] font-semibold text-white/75 leading-relaxed mb-6 px-2">
          {isTie
            ? `Égalité avec ${topCount} jour${topCount > 1 ? 's' : ''} validé${topCount > 1 ? 's' : ''} ce mois-ci !`
            : `En tête du groupe avec ${topCount} jour${topCount > 1 ? 's' : ''} validé${topCount > 1 ? 's' : ''} ce mois-ci !`}
        </p>

        <button
          type="button"
          onClick={handleClose}
          className="w-full h-[48px] rounded-[16px] bg-[#FFD60A] hover:bg-[#FFE033] active:scale-[0.97] text-[#111111] text-[15px] font-extrabold tracking-wide shadow-[0_8px_24px_rgba(255,214,10,0.35)] transition-all cursor-pointer"
        >
          Bravo !
        </button>
      </div>
    </div>
  );
}
