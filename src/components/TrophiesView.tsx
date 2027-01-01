import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Award,
  Gem,
  Medal,
  Lock,
  CheckCircle2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export interface TrophyTier {
  id: 'bronze' | 'silver' | 'gold' | 'diamond';
  name: string;
  rankTitle: string;
  fullTitle: string;
  targetDays: number;
  emoji: string;
  subtitle: string;
  description: string;
  accentColor: string;
  borderClass: string;
  badgeBg: string;
  glowColor: string;
}

export const TROPHY_TIERS: TrophyTier[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    rankTitle: "L'Éclaireur",
    fullTitle: "Bronze — L'Éclaireur",
    targetDays: 5,
    emoji: '🥉',
    subtitle: "L'Éclaireur",
    description: '5 jours de consommation notés dans le mois.',
    accentColor: '#CD7F32',
    borderClass: 'border-amber-600/35 dark:border-amber-500/40',
    badgeBg: 'bg-gradient-to-br from-[#E39A5C] via-[#CD7F32] to-[#8C5220]',
    glowColor: 'rgba(205, 127, 50, 0.25)',
  },
  {
    id: 'silver',
    name: 'Argent',
    rankTitle: 'Le Baroudeur',
    fullTitle: 'Argent — Le Baroudeur',
    targetDays: 12,
    emoji: '🥈',
    subtitle: 'Le Baroudeur',
    description: '12 jours de consommation notés dans le mois.',
    accentColor: '#94A3B8',
    borderClass: 'border-slate-300/50 dark:border-slate-500/50',
    badgeBg: 'bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
    glowColor: 'rgba(203, 213, 225, 0.3)',
  },
  {
    id: 'gold',
    name: 'Or',
    rankTitle: 'Le Conquérant',
    fullTitle: 'Or — Le Conquérant',
    targetDays: 20,
    emoji: '🥇',
    subtitle: 'Le Conquérant',
    description: '20 jours de consommation notés dans le mois.',
    accentColor: '#FFD60A',
    borderClass: 'border-yellow-400/45 dark:border-yellow-400/50',
    badgeBg: 'bg-gradient-to-br from-[#FFE55C] via-[#FFD60A] to-[#CA8A04]',
    glowColor: 'rgba(255, 214, 10, 0.35)',
  },
  {
    id: 'diamond',
    name: 'Diamant',
    rankTitle: "L'Indomptable",
    fullTitle: "Diamant — L'Indomptable",
    targetDays: 28,
    emoji: '💎',
    subtitle: "L'Indomptable",
    description: '28 jours de consommation notés dans le mois.',
    accentColor: '#38BDF8',
    borderClass: 'border-cyan-400/45 dark:border-cyan-400/50',
    badgeBg: 'bg-gradient-to-br from-[#BAE6FD] via-[#38BDF8] to-[#0284C7]',
    glowColor: 'rgba(56, 189, 248, 0.35)',
  },
];

export const JANUARY_TROPHY_TIERS: TrophyTier[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    rankTitle: 'Le Sage',
    fullTitle: 'Bronze — Le Sage',
    targetDays: 5,
    emoji: '🥉',
    subtitle: 'Le Sage',
    description: '5 jours sans alcool en janvier.',
    accentColor: '#CD7F32',
    borderClass: 'border-amber-600/35 dark:border-amber-500/40',
    badgeBg: 'bg-gradient-to-br from-[#E39A5C] via-[#CD7F32] to-[#8C5220]',
    glowColor: 'rgba(205, 127, 50, 0.25)',
  },
  {
    id: 'silver',
    name: 'Argent',
    rankTitle: 'Le Résistant',
    fullTitle: 'Argent — Le Résistant',
    targetDays: 12,
    emoji: '🥈',
    subtitle: 'Le Résistant',
    description: '12 jours sans alcool en janvier.',
    accentColor: '#94A3B8',
    borderClass: 'border-slate-300/50 dark:border-slate-500/50',
    badgeBg: 'bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
    glowColor: 'rgba(203, 213, 225, 0.3)',
  },
  {
    id: 'gold',
    name: 'Or',
    rankTitle: "L'Inflexible",
    fullTitle: "Or — L'Inflexible",
    targetDays: 20,
    emoji: '🥇',
    subtitle: "L'Inflexible",
    description: '20 jours sans alcool en janvier.',
    accentColor: '#16A34A',
    borderClass: 'border-emerald-500/45 dark:border-emerald-400/50',
    badgeBg: 'bg-gradient-to-br from-[#FFE55C] via-[#FFD60A] to-[#CA8A04]',
    glowColor: 'rgba(22, 163, 74, 0.3)',
  },
  {
    id: 'diamond',
    name: 'Diamant',
    rankTitle: 'Dry January Parfait',
    fullTitle: 'Diamant — Dry January Parfait',
    targetDays: 31,
    emoji: '💎',
    subtitle: 'Dry January Parfait',
    description: 'Le mois complet (31/31 jours) sans une goutte d’alcool.',
    accentColor: '#10B981',
    borderClass: 'border-emerald-400/50 dark:border-emerald-400/50',
    badgeBg: 'bg-gradient-to-br from-[#A7F3D0] via-[#10B981] to-[#0284C7]',
    glowColor: 'rgba(16, 185, 129, 0.38)',
  },
];

export function getHighestUnlockedTier(
  count: number,
  isJanuary = false
): TrophyTier | null {
  const tiers = isJanuary ? JANUARY_TROPHY_TIERS : TROPHY_TIERS;
  const unlocked = tiers.filter((t) => count >= t.targetDays);
  return unlocked.length > 0 ? unlocked[unlocked.length - 1] : null;
}

/**
 * Calcule le nombre de jours sans alcool écoulés pour un mois de janvier donné (year)
 * par rapport à todayKey (YYYY-MM-DD).
 */
export function getJanuarySoberStats(
  validatedDates: string[],
  year: number,
  todayKey: string
): { soberDays: number; drinkDays: number; elapsedDays: number; totalDays: number } {
  const totalDays = 31;
  const monthPrefix = `${year}-01-`;
  const [todayYear, todayMonth, todayDay] = todayKey.split('-').map(Number);

  let elapsedDays = 0;
  if (year < todayYear || (year === todayYear && todayMonth > 1)) {
    elapsedDays = totalDays;
  } else if (year === todayYear && todayMonth === 1) {
    elapsedDays = Math.min(totalDays, Math.max(0, todayDay));
  } else {
    elapsedDays = 0;
  }

  const maxDateKey = `${year}-01-${String(elapsedDays).padStart(2, '0')}`;
  const drinkDaysInMonth = validatedDates.filter((d) => d.startsWith(monthPrefix));
  const drinkDaysElapsed =
    elapsedDays > 0
      ? drinkDaysInMonth.filter((d) => d <= maxDateKey).length
      : 0;
  const soberDays = Math.max(0, elapsedDays - drinkDaysElapsed);

  return {
    soberDays,
    drinkDays: drinkDaysInMonth.length,
    elapsedDays,
    totalDays,
  };
}

const MONTHS_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

interface TrophiesViewProps {
  validatedDates: string[];
  todayKey: string;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onTriggerHaptic?: (pattern?: number | number[]) => void;
  onNavigateHome?: () => void;
  onNavigateCalendar?: () => void;
}

export function TrophiesView({
  validatedDates,
  todayKey,
  scrollRef,
  onTriggerHaptic,
  onNavigateHome,
}: TrophiesViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  const selectedYear = selectedDate.getFullYear();
  const selectedMonth = selectedDate.getMonth();
  const isJanuary = selectedMonth === 0;

  const currentMonthPrefix = `${selectedYear}-${String(selectedMonth + 1).padStart(
    2,
    '0'
  )}-`;

  const daysInCurrentMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();

  const { activeCount, drinkCount, tiers, maxTierDays } = useMemo(() => {
    if (isJanuary) {
      const janStats = getJanuarySoberStats(validatedDates, selectedYear, todayKey);
      return {
        activeCount: janStats.soberDays,
        drinkCount: janStats.drinkDays,
        tiers: JANUARY_TROPHY_TIERS,
        maxTierDays: 31,
      };
    }

    const drinks = validatedDates.filter((d) =>
      d.startsWith(currentMonthPrefix)
    ).length;
    return {
      activeCount: drinks,
      drinkCount: drinks,
      tiers: TROPHY_TIERS,
      maxTierDays: 28,
    };
  }, [isJanuary, validatedDates, selectedYear, todayKey, currentMonthPrefix]);

  const isCurrentRealMonth = useMemo(() => {
    const now = new Date();
    return now.getFullYear() === selectedYear && now.getMonth() === selectedMonth;
  }, [selectedYear, selectedMonth]);

  // Trophée le plus élevé atteint ce mois
  const highestUnlockedTier = useMemo(() => {
    return getHighestUnlockedTier(activeCount, isJanuary);
  }, [activeCount, isJanuary]);

  // Prochain trophée à atteindre
  const nextTargetTier = useMemo(() => {
    return tiers.find((t) => activeCount < t.targetDays) || null;
  }, [tiers, activeCount]);

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTriggerHaptic?.(10);
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTriggerHaptic?.(10);
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleResetToCurrentMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTriggerHaptic?.(10);
    setSelectedDate(new Date());
  };

  // Icône du composant selon le palier
  const renderTierIcon = (id: TrophyTier['id'], isUnlocked: boolean) => {
    const iconClass = `w-5 h-5 ${
      isUnlocked
        ? id === 'gold' || id === 'silver'
          ? 'text-[#111111]'
          : 'text-white'
        : 'text-neutral-400 dark:text-neutral-500'
    }`;
    switch (id) {
      case 'bronze':
        return <Medal className={iconClass} />;
      case 'silver':
        return <Award className={iconClass} />;
      case 'gold':
        return <Trophy className={iconClass} />;
      case 'diamond':
        return <Gem className={iconClass} />;
    }
  };

  return (
    <div
      ref={scrollRef}
      className="w-full h-full flex flex-col items-center justify-start overflow-y-auto overscroll-contain px-[18px] pt-1 pb-6 touch-pan-y"
    >
      {/* Sélecteur de mois horizontal */}
      <div className="w-full max-w-[420px] shrink-0 mb-3.5">
        <div className="flex items-center justify-between px-2 py-1.5 bg-[var(--card-bg)] rounded-[18px] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Mois précédent"
            className="spring-icon-btn w-[34px] h-[34px] shrink-0 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer active:scale-90"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center justify-center text-center min-w-0 px-2">
            <span className="text-[13px] font-extrabold uppercase tracking-wider text-[var(--text-main)] leading-tight">
              {MONTHS_FR[selectedMonth]} {selectedYear}
            </span>
            {!isCurrentRealMonth && (
              <button
                type="button"
                onClick={handleResetToCurrentMonth}
                className="text-[10px] font-semibold text-[#FFD60A] underline underline-offset-2 hover:opacity-80 mt-0.5 cursor-pointer"
              >
                Revenir à ce mois-ci
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Mois suivant"
            className="spring-icon-btn w-[34px] h-[34px] shrink-0 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer active:scale-90"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Carte d'en-tête : STATUT DU MOIS */}
      <div className="w-full max-w-[420px] shrink-0 p-4 mb-3 rounded-[22px] bg-[var(--card-bg)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 shrink-0 rounded-full bg-[var(--card-subtle)] flex items-center justify-center text-[17px] shadow-sm">
              {highestUnlockedTier ? highestUnlockedTier.emoji : isJanuary ? '🌿' : '🎯'}
            </span>
            <div className="min-w-0">
              <span
                className={`block text-[10px] font-bold uppercase tracking-wider ${
                  isJanuary
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {isJanuary ? 'Défi Janvier · Sobriété' : 'Statut du mois'}
              </span>
              <span className="block text-[14px] font-extrabold text-[var(--text-main)] truncate">
                {highestUnlockedTier
                  ? highestUnlockedTier.fullTitle
                  : isJanuary
                  ? 'En route pour Le Sage'
                  : 'En route pour le Bronze'}
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span
              className={`text-[20px] font-black tabular-nums ${
                isJanuary
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-[var(--text-main)]'
              }`}
            >
              {activeCount}
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              /{daysInCurrentMonth} j
            </span>
            {isJanuary && (
              <span className="block text-[10px] font-bold text-[var(--text-muted)] leading-none mt-0.5">
                sans alcool
              </span>
            )}
          </div>
        </div>

        {/* Message de motivation */}
        <div className="flex items-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[var(--card-subtle)] text-[11px] font-semibold text-[var(--text-main)] mb-3">
          {isJanuary ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#FFD60A] shrink-0" />
          )}
          <span className="truncate">
            {nextTargetTier ? (
              isJanuary ? (
                nextTargetTier.id === 'diamond' && drinkCount > 0 ? (
                  <span className="text-red-600 dark:text-red-400 font-bold">
                    Diamant (31/31) manqué · {drinkCount} écart{drinkCount > 1 ? 's' : ''} ce mois-ci
                  </span>
                ) : (
                  <>
                    Plus que{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {nextTargetTier.targetDays - activeCount} jour
                      {nextTargetTier.targetDays - activeCount > 1 ? 's' : ''} sobre
                      {nextTargetTier.targetDays - activeCount > 1 ? 's' : ''}
                    </strong>{' '}
                    pour {nextTargetTier.fullTitle} {nextTargetTier.emoji}
                  </>
                )
              ) : (
                <>
                  Plus que{' '}
                  <strong className="text-[#FFD60A] font-bold">
                    {nextTargetTier.targetDays - activeCount} jour
                    {nextTargetTier.targetDays - activeCount > 1 ? 's' : ''}
                  </strong>{' '}
                  pour {nextTargetTier.fullTitle} {nextTargetTier.emoji}
                </>
              )
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                {isJanuary
                  ? 'Bravo ! Mois de janvier complet sans alcool 💎'
                  : 'Félicitations ! Tous les trophées du mois sont débloqués 💎'}
              </span>
            )}
          </span>
        </div>

        {/* Timeline de progression jalonnée */}
        <div className="pt-1 pb-0.5">
          <div className="h-2 w-full bg-[var(--card-subtle)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
            <div
              className={`h-full transition-all duration-500 ease-out rounded-full ${
                isJanuary
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400'
                  : 'bg-gradient-to-r from-amber-500 via-[#FFD60A] to-cyan-400'
              }`}
              style={{
                width: `${Math.min(100, Math.round((activeCount / maxTierDays) * 100))}%`,
              }}
            />
          </div>

          <div className="flex justify-between items-center mt-2 px-0.5">
            {tiers.map((tier) => {
              const isPassed = activeCount >= tier.targetDays;
              return (
                <div
                  key={tier.id}
                  className="flex flex-col items-center gap-0.5"
                  style={{ minWidth: '40px' }}
                >
                  <span
                    className={`text-[12px] transition-transform duration-300 ${
                      isPassed ? 'scale-110 drop-shadow-sm' : 'opacity-40 grayscale'
                    }`}
                  >
                    {tier.emoji}
                  </span>
                  <span
                    className={`text-[9px] font-bold tabular-nums ${
                      isPassed ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {tier.targetDays}j
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Liste des 4 trophées */}
      <div className="w-full max-w-[420px] shrink-0 flex flex-col gap-2.5">
        {tiers.map((tier) => {
          const isUnlocked = activeCount >= tier.targetDays;
          const isDiamondMissed =
            isJanuary && tier.id === 'diamond' && drinkCount > 0 && !isUnlocked;
          const progressPercent = Math.min(
            100,
            Math.round((activeCount / tier.targetDays) * 100)
          );
          const remainingDays = Math.max(0, tier.targetDays - activeCount);

          return (
            <div
              key={tier.id}
              onClick={() => {
                onTriggerHaptic?.(isUnlocked ? [15, 20] : 10);
              }}
              style={{
                boxShadow: isUnlocked
                  ? `0 6px 20px -4px ${tier.glowColor}`
                  : 'var(--shadow-card)',
              }}
              className={`rounded-[20px] p-3.5 transition-all duration-300 border ${
                isDiamondMissed
                  ? 'border-red-500/30 bg-[var(--card-bg)] opacity-80'
                  : `${tier.borderClass} bg-[var(--card-bg)] ${
                      isUnlocked ? '' : 'opacity-85'
                    }`
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Médaille */}
                <div
                  className={`relative shrink-0 w-11 h-11 rounded-[14px] flex items-center justify-center shadow-md transition-transform duration-300 ${
                    isUnlocked
                      ? `${tier.badgeBg} ring-2 ring-white/30 dark:ring-white/10 scale-100`
                      : 'bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 opacity-60'
                  }`}
                >
                  {renderTierIcon(tier.id, isUnlocked)}

                  <div
                    className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm ${
                      isUnlocked
                        ? 'bg-emerald-500 text-white'
                        : isDiamondMissed
                        ? 'bg-red-600 text-white'
                        : 'bg-neutral-600 text-neutral-200'
                    }`}
                  >
                    {isUnlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <Lock className="w-2.5 h-2.5 stroke-[2.5]" />
                    )}
                  </div>
                </div>

                {/* Détails du trophée */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h2 className="text-[13.5px] font-extrabold text-[var(--text-main)] truncate">
                        {tier.fullTitle}
                      </h2>
                      <span className="text-[12px] shrink-0">{tier.emoji}</span>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                        isUnlocked
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isDiamondMissed
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {isUnlocked
                        ? 'Débloqué'
                        : isDiamondMissed
                        ? 'Manqué'
                        : 'Verrouillé'}
                    </span>
                  </div>

                  <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mb-2 font-medium">
                    {isDiamondMissed
                      ? `31/31 jours sobres requis (${drinkCount} écart${drinkCount > 1 ? 's' : ''} en janvier).`
                      : tier.description}
                  </p>

                  {/* Barre de progression individuelle */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[var(--card-subtle)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isUnlocked
                            ? 'bg-emerald-500'
                            : isDiamondMissed
                            ? 'bg-red-500/60'
                            : isJanuary
                            ? 'bg-emerald-500/80'
                            : 'bg-[#FFD60A]'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <span className="text-[10px] font-bold text-[var(--text-main)] tabular-nums shrink-0">
                      {isUnlocked ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {tier.targetDays}/{tier.targetDays} j
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">
                          {activeCount}/{tier.targetDays} j ({remainingDays} restant
                          {remainingDays > 1 ? 's' : ''})
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lien discret retour Accueil */}
      <div className="w-full max-w-[420px] shrink-0 mt-4 flex justify-center">
        <button
          type="button"
          onClick={onNavigateHome}
          className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          <span>Glissez vers la gauche pour revenir à Aujourd&apos;hui</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
