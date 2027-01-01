import React, { useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export interface GuiltMessage {
  judgement: string;
  effectTitle: string;
  effectDetail: string;
}

export const JANUARY_GUILT_MESSAGES: GuiltMessage[] = [
  {
    judgement: 'Déjà craqué ?',
    effectTitle: 'Sommeil saboté',
    effectDetail:
      "Même un seul verre fragmente ton sommeil paradoxal : tu dors moins profondément et tu récupères beaucoup moins bien.",
  },
  {
    judgement: 'C’était vraiment nécessaire ?',
    effectTitle: 'Surcharge du foie',
    effectDetail:
      "Ton foie met tout le reste en pause pour éliminer l’éthanol, transformé en acétaldéhyde, une substance toxique pour tes cellules.",
  },
  {
    judgement: 'Ton corps te regarde… et soupire.',
    effectTitle: 'Déshydratation & fatigue',
    effectDetail:
      "L’alcool bloque l’hormone antidiurétique : ton cerveau se déshydrate et ton niveau d’énergie chute dès le lendemain.",
  },
  {
    judgement: 'Tu avais pourtant dit que tu ralentissais.',
    effectTitle: 'Pic d’anxiété demain',
    effectDetail:
      "Après l’effet détente artificiel, ton cerveau compense par un pic de cortisol : irritabilité, stress et moral en baisse.",
  },
  {
    judgement: 'Encore un verre en janvier ?',
    effectTitle: 'Immunité affaiblie',
    effectDetail:
      "Chaque consommation diminue tes défenses immunitaires pendant près de 24 heures, te rendant plus vulnérable aux virus d’hiver.",
  },
  {
    judgement: 'Ton toi de demain ne te remercie pas.',
    effectTitle: 'Concentration en baisse',
    effectDetail:
      "L’alcool ralentit la transmission entre tes neurones et brouille ta mémoire ainsi que ta clarté mentale le lendemain.",
  },
  {
    judgement: 'Un verre en appelle toujours un autre…',
    effectTitle: 'Cœur et tension sollicités',
    effectDetail:
      "Consommer régulièrement accélère le rythme cardiaque au repos et fait grimper la pression artérielle.",
  },
  {
    judgement: 'Vraiment ? Aujourd’hui encore ?',
    effectTitle: 'Peau terne & inflammation',
    effectDetail:
      "L’alcool assèche la peau, favorise l’inflammation cellulaire et accélère le vieillissement cutané.",
  },
  {
    judgement: 'Janvier devait être une pause, non ?',
    effectTitle: 'Calories vides & métabolisme ralenti',
    effectDetail:
      "L’alcool apporte presque autant de calories que le gras pur tout en bloquant la combustion normale des graisses.",
  },
  {
    judgement: 'Tu es sûr que ça valait le coup ?',
    effectTitle: 'Estomac & microbiote agressés',
    effectDetail:
      "L’éthanol irrite la muqueuse digestive, favorise les reflux et déséquilibre la flore intestinale.",
  },
];

interface JanuaryGuiltModalProps {
  message: GuiltMessage | null;
  januaryDrinkCount: number;
  onConfirmKeep: () => void;
  onCancelDrink: () => void;
}

export function JanuaryGuiltModal({
  message,
  januaryDrinkCount,
  onConfirmKeep,
  onCancelDrink,
}: JanuaryGuiltModalProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      const raf = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(raf);
    } else {
      setIsVisible(false);
    }
  }, [message]);

  if (!message) return null;

  const handleKeep = () => {
    setIsVisible(false);
    window.setTimeout(() => onConfirmKeep(), 180);
  };

  const handleUndo = () => {
    setIsVisible(false);
    window.setTimeout(() => onCancelDrink(), 180);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guilt-modal-title"
      onClick={handleKeep}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center px-5 bg-[#2A0408]/75 transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="guilt-modal-card w-full max-w-[360px] rounded-[28px] bg-[#17090B] text-[#FAF5F5] border border-red-500/35 p-6 shadow-[0_24px_70px_rgba(220,38,38,0.45)] flex flex-col items-center text-center"
      >
        {/* Alerte rouge pulsante */}
        <div className="relative flex items-center justify-center mb-4 mt-1">
          <div
            className="absolute w-28 h-28 rounded-full blur-2xl animate-pulse pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(239,68,68,0.6) 0%, rgba(239,68,68,0) 72%)',
            }}
          />
          <div className="relative w-18 h-18 rounded-[22px] bg-gradient-to-br from-[#EF4444] via-[#DC2626] to-[#991B1B] flex items-center justify-center shadow-[0_0_32px_rgba(239,68,68,0.55)] ring-2 ring-red-400/50">
            <AlertTriangle className="w-9 h-9 text-white stroke-[2.3]" />
          </div>
        </div>

        {/* Compteur sobre / écart en janvier */}
        <span className="text-[11px] font-bold tracking-[1.4px] uppercase text-red-400 mb-1.5 tabular-nums">
          Mode Janvier · Écart n°{januaryDrinkCount}
        </span>

        {/* Phrase qui juge */}
        <h2
          id="guilt-modal-title"
          className="text-[23px] font-extrabold text-white leading-tight mb-4 [text-wrap:balance]"
        >
          {message.judgement}
        </h2>

        {/* Effet néfaste concret de l'alcool */}
        <div className="w-full rounded-[18px] bg-[#260D10] border border-red-500/20 px-4 py-3.5 text-left mb-5">
          <span className="block text-[12px] font-extrabold text-red-400 mb-1">
            Effet réel : {message.effectTitle}
          </span>
          <p className="text-[13px] font-medium text-white/85 leading-relaxed">
            {message.effectDetail}
          </p>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2">
          <button
            type="button"
            onClick={handleKeep}
            className="w-full h-[46px] rounded-[16px] bg-[#DC2626] hover:bg-[#EF4444] active:scale-[0.97] text-white text-[14px] font-extrabold tracking-wide shadow-[0_8px_24px_rgba(220,38,38,0.4)] transition-all cursor-pointer"
          >
            J&apos;assume quand même
          </button>

          <button
            type="button"
            onClick={handleUndo}
            className="w-full h-[42px] rounded-[14px] bg-white/[0.06] hover:bg-white/[0.11] active:scale-[0.98] text-emerald-300 text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.4]" />
            <span>Finalement, je reste sobre (annuler)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
