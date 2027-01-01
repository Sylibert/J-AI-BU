import React, { useMemo, useState } from 'react';
import {
  Users,
  Copy,
  Check,
  RefreshCw,
  UserPlus,
  Settings2,
} from 'lucide-react';
import { UseSupabaseGroupReturn } from '../hooks/useSupabaseGroup';
import {
  getHighestUnlockedTier,
  getJanuarySoberStats,
  TrophyTier,
} from './TrophiesView';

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

/**
 * Insigne SVG d'étoile stylisé avec reflets métalliques selon le rang mensuel du membre :
 * - Moins de 5 jours : Aucun badge
 * - 5 à 11 jours : Bronze
 * - 12 à 19 jours : Argent
 * - 20 à 27 jours (ou 20 à 30 en janvier) : Or
 * - 28+ jours (ou 31/31 en janvier) : Diamant
 */
function MemberTierStarBadge({
  count,
  isJanuary,
}: {
  count: number;
  isJanuary: boolean;
}) {
  const tier = getHighestUnlockedTier(count, isJanuary);
  if (!tier) return null;

  const badgeStyles: Record<
    TrophyTier['id'],
    {
      gradientId: string;
      stops: [string, string, string];
      stroke: string;
      textColor: string;
    }
  > = {
    bronze: {
      gradientId: 'star-grad-bronze',
      stops: ['#F3B680', '#CD7F32', '#8C5220'],
      stroke: '#A05A2C',
      textColor: 'text-[#B86B28] dark:text-[#E59A59]',
    },
    silver: {
      gradientId: 'star-grad-silver',
      stops: ['#FFFFFF', '#CBD5E1', '#94A3B8'],
      stroke: '#94A3B8',
      textColor: 'text-slate-600 dark:text-slate-200',
    },
    gold: {
      gradientId: 'star-grad-gold',
      stops: ['#FFF380', '#FFD60A', '#D99B00'],
      stroke: '#CA8A04',
      textColor: 'text-[#9A6E00] dark:text-[#FFD60A]',
    },
    diamond: {
      gradientId: 'star-grad-diamond',
      stops: ['#E0F2FE', '#38BDF8', '#0284C7'],
      stroke: '#0284C7',
      textColor: 'text-sky-600 dark:text-sky-300',
    },
  };

  const style = badgeStyles[tier.id];

  return (
    <span
      title={`${tier.fullTitle} (${count} j ${isJanuary ? 'sobres' : 'ce mois-ci'})`}
      aria-label={tier.fullTitle}
      className="inline-flex items-center gap-1 shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-3.5 h-3.5 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={style.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={style.stops[0]} />
            <stop offset="55%" stopColor={style.stops[1]} />
            <stop offset="100%" stopColor={style.stops[2]} />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${style.gradientId})`}
          stroke={style.stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
          d="M12 2.2l2.92 6.08 6.68.92-4.86 4.68 1.18 6.62L12 17.32 6.08 20.5l1.18-6.62L2.4 9.2l6.68-.92L12 2.2z"
        />
      </svg>
      <span className={`text-[10.5px] font-extrabold leading-none ${style.textColor}`}>
        {tier.name}
      </span>
    </span>
  );
}

interface FriendsCircleViewProps {
  supabaseGroup: UseSupabaseGroupReturn;
  todayKey: string;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onTriggerHaptic?: (pattern?: number | number[]) => void;
}

export function FriendsCircleView({
  supabaseGroup,
  todayKey,
  scrollRef,
  onTriggerHaptic,
}: FriendsCircleViewProps) {
  const {
    groupId,
    isConfigured,
    setIsModalOpen,
    isLoadingGroup,
    members,
    refreshGroupData,
    getInviteLink,
  } = supabaseGroup;

  const [copiedInvite, setCopiedInvite] = useState(false);

  const [todayYear, todayMonth] = todayKey.split('-').map(Number);
  const isJanuary = todayMonth === 1;
  const currentMonthLabel = `${MONTHS_FR[Math.max(0, todayMonth - 1)]} ${todayYear}`;

  const rankedMembers = useMemo(() => {
    const enriched = members.map((member) => {
      if (isJanuary) {
        const jan = getJanuarySoberStats(member.loggedDates, todayYear, todayKey);
        return {
          ...member,
          displayScore: jan.soberDays,
        };
      }
      return {
        ...member,
        displayScore: member.monthCount,
      };
    });

    return enriched.sort((a, b) => {
      if (b.displayScore !== a.displayScore) return b.displayScore - a.displayScore;
      if (isJanuary) {
        if (a.hasValidatedToday !== b.hasValidatedToday) {
          return a.hasValidatedToday ? 1 : -1;
        }
      } else {
        if (a.hasValidatedToday !== b.hasValidatedToday) {
          return a.hasValidatedToday ? -1 : 1;
        }
      }
      return a.userName.localeCompare(b.userName, 'fr');
    });
  }, [members, isJanuary, todayYear, todayKey]);

  const soberTodayCount = rankedMembers.filter((m) => !m.hasValidatedToday).length;
  const validatedTodayCount = rankedMembers.filter((m) => m.hasValidatedToday).length;

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = getInviteLink();
    if (!link) return;
    onTriggerHaptic?.(10);

    try {
      await navigator.clipboard.writeText(link);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = link;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2200);
    }
  };

  return (
    <div
      ref={scrollRef}
      className="w-full h-full flex flex-col items-center overflow-y-auto overscroll-contain px-[18px] pt-1 pb-6 touch-pan-y"
    >
      {/* En-tête du groupe & bouton d'invitation */}
      <div className="w-full max-w-[420px] p-4 mb-3.5 rounded-[22px] bg-[var(--card-bg)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] shrink-0">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                isJanuary
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#FFD60A] text-[#111111]'
              }`}
            >
              <Users className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[15px] font-extrabold text-[var(--text-main)] truncate">
                  {groupId ? `#${groupId}` : 'Aucun groupe actif'}
                </h2>
              </div>
              <p className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                {isConfigured
                  ? isJanuary
                    ? `${soberTodayCount}/${rankedMembers.length} sobres aujourd'hui · ${currentMonthLabel}`
                    : `${validatedTodayCount}/${rankedMembers.length} ont validé aujourd'hui · ${currentMonthLabel}`
                  : 'Configure ton profil pour voir tes potes'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isConfigured && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTriggerHaptic?.(10);
                  void refreshGroupData();
                }}
                aria-label="Actualiser le groupe"
                className="spring-icon-btn w-9 h-9 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoadingGroup ? 'animate-spin' : ''}`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTriggerHaptic?.(10);
                setIsModalOpen(true);
              }}
              aria-label="Modifier mon pseudo ou mon groupe"
              className="spring-icon-btn w-9 h-9 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Actions rapides : Copier le lien d'invitation ou configurer */}
        {isConfigured ? (
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full h-[40px] px-3.5 rounded-[14px] bg-[var(--card-subtle)] hover:bg-[var(--btn-hover)] border border-[var(--border-subtle)] text-[12px] font-bold text-[var(--text-main)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copiedInvite ? (
              <>
                <Check className="w-4 h-4 text-emerald-500 stroke-[2.5]" />
                <span className="text-emerald-600 dark:text-emerald-400">
                  Lien d&apos;invitation copié !
                </span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Inviter un pote dans #{groupId}</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onTriggerHaptic?.(10);
              setIsModalOpen(true);
            }}
            className="w-full h-[42px] px-4 rounded-[14px] bg-[#FFD60A] text-[#111111] text-[13px] font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4 stroke-[2.4]" />
            <span>Choisir mon prénom et mon groupe</span>
          </button>
        )}
      </div>

      {/* Légende de la liste */}
      <div className="w-full max-w-[420px] shrink-0 flex items-center justify-between px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        <span>Membre & état du jour</span>
        <span>{isJanuary ? 'Jours sobres' : 'Ce mois-ci'}</span>
      </div>

      {/* Liste des membres du groupe */}
      <div className="w-full max-w-[420px] shrink-0 flex flex-col gap-2">
        {rankedMembers.length === 0 ? (
          <div className="w-full rounded-[20px] p-6 bg-[var(--card-bg)] border border-[var(--border-subtle)] text-center">
            <p className="text-[13px] font-bold text-[var(--text-main)] mb-1">
              Aucun membre trouvé dans ce cercle
            </p>
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Configure ton prénom ou partage le lien d&apos;invitation avec tes amis pour commencer le suivi.
            </p>
          </div>
        ) : (
          rankedMembers.map((member) => {
            const memberTier = getHighestUnlockedTier(member.displayScore, isJanuary);
            return (
              <div
                key={member.userName.toLowerCase()}
                className="w-full rounded-[20px] px-4 py-3.5 bg-[var(--card-bg)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] flex items-center justify-between gap-3 transition-colors"
              >
                {/* Gauche : Pastille d'état du jour + Prénom + Badge/Étoile de palier */}
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-label={
                      isJanuary
                        ? member.hasValidatedToday
                          ? "A bu aujourd'hui"
                          : "Sobre aujourd'hui"
                        : member.hasValidatedToday
                        ? "A validé sa journée aujourd'hui"
                        : "N'a pas encore validé aujourd'hui"
                    }
                    title={
                      isJanuary
                        ? member.hasValidatedToday
                          ? "Écart aujourd'hui"
                          : "Sobre aujourd'hui"
                        : member.hasValidatedToday
                        ? "Validé aujourd'hui"
                        : "Pas encore validé aujourd'hui"
                    }
                    className={`w-4 h-4 rounded-full shrink-0 transition-all duration-300 ${
                      isJanuary
                        ? member.hasValidatedToday
                          ? 'bg-[#DC2626] shadow-[0_0_10px_rgba(220,38,38,0.45)]'
                          : 'bg-[#16A34A] shadow-[0_0_10px_rgba(22,163,74,0.4)]'
                        : member.hasValidatedToday
                        ? 'bg-[#FFD60A] shadow-[0_0_10px_rgba(255,214,10,0.45)]'
                        : 'bg-transparent border-2 border-neutral-300 dark:border-neutral-600'
                    }`}
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[14px] font-extrabold text-[var(--text-main)] truncate">
                        {member.userName}
                      </span>
                      {member.isCurrentUser && (
                        <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                          · Toi
                        </span>
                      )}
                      <MemberTierStarBadge
                        count={member.displayScore}
                        isJanuary={isJanuary}
                      />
                    </div>
                    <span className="block text-[11px] font-semibold text-[var(--text-muted)] truncate">
                      {isJanuary
                        ? member.hasValidatedToday
                          ? "Écart noté aujourd'hui"
                          : "Sobre aujourd'hui"
                        : member.hasValidatedToday
                        ? "Noté pour aujourd'hui"
                        : 'En attente aujourd’hui'}
                      {memberTier ? ` · ${memberTier.rankTitle}` : ''}
                    </span>
                  </div>
                </div>

                {/* Droite : Compteur du mois (sobres en janvier, bus les autres mois) */}
                <div className="text-right shrink-0">
                  <span
                    className={`text-[18px] font-extrabold tabular-nums ${
                      isJanuary
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[var(--text-main)]'
                    }`}
                  >
                    {member.displayScore}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--text-muted)] ml-1">
                    j
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
