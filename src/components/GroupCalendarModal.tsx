import React, { useMemo, useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, UserPlus } from 'lucide-react';
import { GroupMemberStat } from '../lib/supabase';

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

const WEEKDAYS_FR = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface MemberPalette {
  bg: string;
  text: string;
  soft: string;
  glow: string;
}

const MEMBER_COLORS: MemberPalette[] = [
  { bg: '#FFD60A', text: '#111111', soft: 'rgba(255, 214, 10, 0.16)', glow: 'rgba(255, 214, 10, 0.35)' },
  { bg: '#38BDF8', text: '#0B1726', soft: 'rgba(56, 189, 248, 0.16)', glow: 'rgba(56, 189, 248, 0.35)' },
  { bg: '#34D399', text: '#06281C', soft: 'rgba(52, 211, 153, 0.16)', glow: 'rgba(52, 211, 153, 0.35)' },
  { bg: '#FB7185', text: '#FFFFFF', soft: 'rgba(251, 113, 133, 0.16)', glow: 'rgba(251, 113, 133, 0.35)' },
  { bg: '#A78BFA', text: '#FFFFFF', soft: 'rgba(167, 139, 250, 0.16)', glow: 'rgba(167, 139, 250, 0.35)' },
  { bg: '#FB923C', text: '#1F1105', soft: 'rgba(251, 146, 60, 0.16)', glow: 'rgba(251, 146, 60, 0.35)' },
  { bg: '#2DD4BF', text: '#042F2E', soft: 'rgba(45, 212, 191, 0.16)', glow: 'rgba(45, 212, 191, 0.35)' },
  { bg: '#F472B6', text: '#FFFFFF', soft: 'rgba(244, 114, 182, 0.16)', glow: 'rgba(244, 114, 182, 0.35)' },
];

interface GroupCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: GroupMemberStat[];
  groupId: string;
  initialDisplayedDate: Date;
  todayKey: string;
  onOpenProfileModal: () => void;
  onTriggerHaptic?: (pattern?: number | number[]) => void;
}

export function GroupCalendarModal({
  isOpen,
  onClose,
  members,
  groupId,
  initialDisplayedDate,
  todayKey,
  onOpenProfileModal,
  onTriggerHaptic,
}: GroupCalendarModalProps) {
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null);
  const [modalDate, setModalDate] = useState<Date>(() => new Date(initialDisplayedDate));
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedUserName(null);
      setModalDate(new Date(initialDisplayedDate));
      const raf = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(raf);
    } else {
      setIsVisible(false);
    }
  }, [isOpen, initialDisplayedDate]);

  // Associer une couleur unique et stable à chaque participant
  const coloredMembers = useMemo(() => {
    const sortedForColor = [...members].sort((a, b) =>
      a.userName.localeCompare(b.userName, 'fr')
    );
    const colorMap = new Map<string, MemberPalette>();
    sortedForColor.forEach((m, idx) => {
      colorMap.set(m.userName.toLowerCase(), MEMBER_COLORS[idx % MEMBER_COLORS.length]);
    });

    const displayedMonthPrefix = `${modalDate.getFullYear()}-${String(
      modalDate.getMonth() + 1
    ).padStart(2, '0')}-`;

    return members.map((member) => ({
      ...member,
      color:
        colorMap.get(member.userName.toLowerCase()) || MEMBER_COLORS[0],
      displayedMonthCount: member.loggedDates.filter((d) =>
        d.startsWith(displayedMonthPrefix)
      ).length,
    }));
  }, [members, modalDate]);

  const selectedMember = useMemo(() => {
    if (!selectedUserName) return null;
    return (
      coloredMembers.find(
        (m) => m.userName.toLowerCase() === selectedUserName.toLowerCase()
      ) || null
    );
  }, [coloredMembers, selectedUserName]);

  const memberCalendar = useMemo(() => {
    const year = modalDate.getFullYear();
    const month = modalDate.getMonth();
    const isJanuary = month === 0;
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const startOffset = (firstDayOfMonth + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const loggedSet = new Set(selectedMember?.loggedDates || []);

    const emptyCells = Array.from({ length: startOffset }, (_, idx) => idx);
    const dayCells = Array.from({ length: daysInMonth }, (_, idx) => {
      const dayNumber = idx + 1;
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(
        dayNumber
      ).padStart(2, '0')}`;
      return {
        dayNumber,
        dateKey,
        isToday: dateKey === todayKey,
        isPastOrToday: dateKey <= todayKey,
        isValidated: loggedSet.has(dateKey),
      };
    });

    const soberDaysCount = dayCells.filter(
      (c) => c.isPastOrToday && !c.isValidated
    ).length;

    return {
      monthLabel: `${MONTHS_FR[month]} ${year}`,
      isJanuary,
      daysInMonth,
      soberDaysCount,
      emptyCells,
      dayCells,
    };
  }, [modalDate, selectedMember, todayKey]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsVisible(false);
    window.setTimeout(() => onClose(), 180);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Calendriers des membres du groupe"
      onClick={handleClose}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center px-5 bg-black/45 dark:bg-black/65 transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: isVisible ? 'scale(1)' : 'scale(0.92)',
          transition:
            'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease-out',
        }}
        className="w-full max-w-[380px] max-h-[82vh] flex flex-col rounded-[28px] bg-[var(--card-bg)] text-[var(--text-main)] border border-[var(--border-subtle)] shadow-[0_24px_60px_rgba(0,0,0,0.35)] overflow-hidden"
      >
        {/* En-tête */}
        <div className="flex items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {selectedMember ? (
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic?.(10);
                  setSelectedUserName(null);
                }}
                aria-label="Retour à la liste des membres"
                className="spring-icon-btn w-8 h-8 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              </button>
            ) : null}

            {selectedMember ? (
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedMember.color.bg }}
                />
                <h2 className="text-[15px] font-extrabold truncate">
                  {selectedMember.userName}
                  {selectedMember.isCurrentUser ? ' · Toi' : ''}
                </h2>
              </div>
            ) : (
              <div className="min-w-0">
                <h2 className="text-[15px] font-extrabold truncate">
                  Calendriers du groupe
                </h2>
                <span className="block text-[11px] font-semibold text-[var(--text-muted)] truncate">
                  {groupId ? `#${groupId}` : 'Choisis un membre pour voir ses jours'}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer"
            className="spring-icon-btn w-8 h-8 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.4]" />
          </button>
        </div>

        {/* Contenu principal */}
        {selectedMember ? (
          <div className="p-5 overflow-y-auto">
            {/* Navigation de mois + compteur de la personne */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic?.(10);
                  setModalDate(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                  );
                }}
                aria-label="Mois précédent"
                className="spring-icon-btn w-9 h-9 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              </button>

              <div className="flex flex-col items-center text-center">
                <span className="text-[13.5px] font-extrabold uppercase tracking-[0.6px]">
                  {memberCalendar.monthLabel}
                </span>
                {memberCalendar.isJanuary ? (
                  <span className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-bold tabular-nums">
                    <span className="text-red-600 dark:text-red-400">
                      {selectedMember.displayedMonthCount} j bus
                    </span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {memberCalendar.soberDaysCount} j sobre
                      {memberCalendar.soberDaysCount > 1 ? 's' : ''}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: selectedMember.color.bg }}
                    />
                    {selectedMember.displayedMonthCount} jour
                    {selectedMember.displayedMonthCount > 1 ? 's' : ''} /{' '}
                    {memberCalendar.daysInMonth}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic?.(10);
                  setModalDate(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                  );
                }}
                aria-label="Mois suivant"
                className="spring-icon-btn w-9 h-9 rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Jours de la semaine */}
            <div className="grid grid-cols-7 mb-2 text-center">
              {WEEKDAYS_FR.map((label, idx) => (
                <span
                  key={idx}
                  className="text-[10.5px] font-bold text-[var(--text-muted)] py-1"
                >
                  {label}
                </span>
              ))}
            </div>

            {/* Grille du calendrier de la personne */}
            <div className="grid grid-cols-7 gap-y-2 gap-x-1 justify-items-center">
              {memberCalendar.emptyCells.map((emptyIdx) => (
                <div
                  key={`member-empty-${emptyIdx}`}
                  className="w-[36px] h-[36px]"
                />
              ))}

              {memberCalendar.dayCells.map(
                ({ dayNumber, dateKey, isToday, isPastOrToday, isValidated }) => {
                  if (memberCalendar.isJanuary) {
                    return (
                      <div
                        key={dateKey}
                        aria-label={`${dayNumber} ${memberCalendar.monthLabel}${
                          isValidated ? ' (bu)' : ' (sans alcool)'
                        }`}
                        className={`w-[36px] h-[36px] rounded-full flex items-center justify-center text-[13px] tabular-nums transition-all ${
                          isValidated
                            ? isToday
                              ? 'bg-[#DC2626] text-white font-extrabold shadow-[inset_0_0_0_2px_#FFFFFF,0_3px_10px_rgba(220,38,38,0.4)]'
                              : 'bg-[#DC2626] text-white font-extrabold shadow-[0_3px_10px_rgba(220,38,38,0.35)]'
                            : isPastOrToday
                            ? isToday
                              ? 'bg-[#16A34A] text-white font-extrabold shadow-[inset_0_0_0_2px_#FFFFFF,0_3px_10px_rgba(22,163,74,0.35)]'
                              : 'bg-[#16A34A] text-white font-extrabold shadow-[0_3px_10px_rgba(22,163,74,0.3)]'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold'
                        }`}
                      >
                        {dayNumber}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={dateKey}
                      aria-label={`${dayNumber} ${memberCalendar.monthLabel}${
                        isValidated ? ' (validé)' : ''
                      }`}
                      style={
                        isValidated
                          ? {
                              backgroundColor: selectedMember.color.bg,
                              color: selectedMember.color.text,
                              boxShadow: isToday
                                ? `inset 0 0 0 2px #111111, 0 3px 10px ${selectedMember.color.glow}`
                                : `0 3px 10px ${selectedMember.color.glow}`,
                            }
                          : undefined
                      }
                      className={`w-[36px] h-[36px] rounded-full flex items-center justify-center text-[13px] tabular-nums transition-all ${
                        isValidated
                          ? 'font-extrabold'
                          : isToday
                          ? 'font-bold text-[var(--text-main)] shadow-[inset_0_0_0_1.6px_var(--text-main)]'
                          : 'font-semibold text-[var(--text-muted)]'
                      }`}
                    >
                      {dayNumber}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 overflow-y-auto flex flex-col gap-2">
            {coloredMembers.length === 0 ? (
              <div className="py-6 px-3 text-center flex flex-col items-center gap-3">
                <p className="text-[13px] font-bold text-[var(--text-main)]">
                  Aucun participant pour le moment
                </p>
                <p className="text-[11.5px] font-medium text-[var(--text-muted)]">
                  Configure ton prénom et ton groupe pour consulter le calendrier de chaque membre.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onTriggerHaptic?.(10);
                    handleClose();
                    window.setTimeout(() => onOpenProfileModal(), 200);
                  }}
                  className="h-[40px] px-4 rounded-[14px] bg-[#FFD60A] text-[#111111] text-[12.5px] font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 stroke-[2.4]" />
                  <span>Rejoindre un groupe</span>
                </button>
              </div>
            ) : (
              coloredMembers.map((member) => (
                <button
                  key={member.userName.toLowerCase()}
                  type="button"
                  onClick={() => {
                    onTriggerHaptic?.(10);
                    setSelectedUserName(member.userName);
                  }}
                  className="w-full px-3.5 py-3 rounded-[18px] bg-[var(--card-subtle)] hover:bg-[var(--btn-hover)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      style={{
                        backgroundColor: member.color.bg,
                        color: member.color.text,
                        boxShadow: `0 2px 8px ${member.color.glow}`,
                      }}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[14px] font-extrabold shrink-0 uppercase"
                    >
                      {member.userName.charAt(0)}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-extrabold text-[var(--text-main)] truncate">
                          {member.userName}
                        </span>
                        {member.isCurrentUser && (
                          <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                            · Toi
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] font-semibold text-[var(--text-muted)]">
                        {member.displayedMonthCount} jour
                        {member.displayedMonthCount > 1 ? 's' : ''} en{' '}
                        {MONTHS_FR[modalDate.getMonth()].toLowerCase()}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
