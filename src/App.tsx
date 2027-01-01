/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  Calendar as CalendarIcon,
  User,
  Users,
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useHydrationReminder } from './hooks/useHydrationReminder';
import { NotificationReminderModal } from './components/NotificationReminderModal';
import { useTheme } from './hooks/useTheme';
import { ThemeToggle } from './components/ThemeToggle';
import { TrophiesView, TROPHY_TIERS, TrophyTier } from './components/TrophiesView';
import { FriendsCircleView } from './components/FriendsCircleView';
import { useSupabaseGroup } from './hooks/useSupabaseGroup';
import { SupabaseProfileModal } from './components/SupabaseProfileModal';
import { LevelUpModal } from './components/LevelUpModal';
import { MonthlyChampionModal } from './components/MonthlyChampionModal';
import { GroupCalendarModal } from './components/GroupCalendarModal';
import {
  JanuaryGuiltModal,
  JANUARY_GUILT_MESSAGES,
  GuiltMessage,
} from './components/JanuaryGuiltModal';

const STORAGE_KEY = 'gbu_validated_dates';
const CELEBRATED_TIERS_KEY = 'gbu_celebrated_tiers';
const CHAMPION_CELEBRATED_KEY = 'gbu_monthly_champion_celebrated';

declare global {
  interface Window {
    confetti?: (options?: Record<string, unknown>) => void;
  }
}

function hasCelebratedTier(monthPrefix: string, tierId: string): boolean {
  try {
    const raw = localStorage.getItem(CELEBRATED_TIERS_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw);
    return Array.isArray(list) && list.includes(`${monthPrefix}${tierId}`);
  } catch {
    return false;
  }
}

function markTierCelebrated(monthPrefix: string, tierId: string): void {
  try {
    const raw = localStorage.getItem(CELEBRATED_TIERS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const key = `${monthPrefix}${tierId}`;
    if (Array.isArray(list) && !list.includes(key)) {
      localStorage.setItem(CELEBRATED_TIERS_KEY, JSON.stringify([...list, key]));
    }
  } catch {
    // ignore storage errors
  }
}

function launchGoldenConfetti(): void {
  if (typeof window !== 'undefined' && typeof window.confetti === 'function') {
    window.confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.58 },
      colors: ['#FFD60A', '#FFF380', '#F59E0B', '#FFFFFF'],
    });
  }
}

function launchChampionConfetti(): void {
  if (typeof window !== 'undefined' && typeof window.confetti === 'function') {
    const colors = ['#FFD60A', '#FFF380', '#38BDF8', '#FB7185', '#FFFFFF'];
    window.confetti({
      particleCount: 90,
      angle: 60,
      spread: 65,
      origin: { x: 0.1, y: 0.65 },
      colors,
    });
    window.confetti({
      particleCount: 90,
      angle: 120,
      spread: 65,
      origin: { x: 0.9, y: 0.65 },
      colors,
    });
    window.setTimeout(() => {
      window.confetti?.({
        particleCount: 70,
        spread: 100,
        origin: { y: 0.5 },
        colors,
      });
    }, 280);
  }
}

function isLastDayOfMonthKey(dateKey: string): boolean {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return false;
  const [year, month, day] = parts;
  const lastDay = new Date(year, month, 0).getDate();
  return day === lastDay;
}

function hasCelebratedChampion(monthKey: string): boolean {
  try {
    const raw = localStorage.getItem(CHAMPION_CELEBRATED_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw);
    return Array.isArray(list) && list.includes(monthKey);
  } catch {
    return false;
  }
}

function markChampionCelebrated(monthKey: string): void {
  try {
    const raw = localStorage.getItem(CHAMPION_CELEBRATED_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list) && !list.includes(monthKey)) {
      localStorage.setItem(CHAMPION_CELEBRATED_KEY, JSON.stringify([...list, monthKey]));
    }
  } catch {
    // ignore storage errors
  }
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

const WEEKDAYS_FR = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function formatDateKey(dateObj: Date): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayKey(): string {
  return formatDateKey(new Date());
}

function loadValidatedDates(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function saveValidatedDates(dates: string[]): void {
  try {
    const uniqueSorted = Array.from(new Set(dates)).sort();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueSorted));
  } catch (e) {
    console.error('Erreur de sauvegarde localStorage', e);
  }
}

function triggerHaptic(pattern: number | number[] = 10): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(pattern);
  }
}

/**
 * Pour remplacer le texte du bouton par vos propres images PNG transparentes :
 * 1. Déposez `btn-jai-bu.png` et `btn-note.png` dans le dossier `/public`.
 * 2. Passez `USE_CUSTOM_BUTTON_IMAGES` à `true` ci-dessous.
 */
const USE_CUSTOM_BUTTON_IMAGES = false;

export default function App() {
  const [validatedDates, setValidatedDates] = useState<string[]>(() => loadValidatedDates());
  const [celebratedTierModal, setCelebratedTierModal] = useState<TrophyTier | null>(null);
  const [isGroupCalendarOpen, setIsGroupCalendarOpen] = useState(false);
  const [championModal, setChampionModal] = useState<{
    winners: string[];
    topCount: number;
    monthLabel: string;
    isJanuaryInverted: boolean;
  } | null>(null);
  const [guiltModalState, setGuiltModalState] = useState<{
    message: GuiltMessage;
    januaryDrinkCount: number;
  } | null>(null);
  const [guiltFlashTrigger, setGuiltFlashTrigger] = useState<number>(0);
  const [isGuiltShaking, setIsGuiltShaking] = useState<boolean>(false);
  const guiltMessageIndexRef = useRef<number>(-1);
  const location = useLocation();
  const navigate = useNavigate();
  const isCircleRoute =
    location.pathname.startsWith('/cercle') || location.pathname.startsWith('/potes');
  const currentView: 'trophies' | 'tracker' | 'calendar' =
    location.pathname.startsWith('/trophies') || isCircleRoute
      ? 'trophies'
      : location.pathname.startsWith('/calendar')
      ? 'calendar'
      : 'tracker';

  const trophiesSubView: 'trophies' | 'friends' = isCircleRoute ? 'friends' : 'trophies';

  const setCurrentView = useCallback(
    (view: 'trophies' | 'tracker' | 'calendar') => {
      if (view === 'trophies') {
        navigate('/trophies');
      } else if (view === 'calendar') {
        navigate('/calendar');
      } else {
        navigate('/');
      }
    },
    [navigate]
  );

  const setTrophiesSubView = useCallback(
    (subView: 'trophies' | 'friends') => {
      if (subView === 'friends') {
        navigate('/cercle');
      } else {
        navigate('/trophies');
      }
    },
    [navigate]
  );

  const [displayedDate, setDisplayedDate] = useState<Date>(() => new Date());
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [animTrigger, setAnimTrigger] = useState<number>(0);
  const [isPopAnimating, setIsPopAnimating] = useState(false);
  const [isPressingButton, setIsPressingButton] = useState(false);
  const [customImgError, setCustomImgError] = useState<{ initial: boolean; validated: boolean }>({
    initial: false,
    validated: false,
  });

  // Synchronisation Supabase & Gestion du Cercle de Potes
  const supabaseGroup = useSupabaseGroup(validatedDates, setValidatedDates, todayKey);

  // États pour le slide horizontal (Swipe gauche / droite) et vertical (Trophées ↕ Potes)
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trophiesScrollRef = useRef<HTMLDivElement | null>(null);
  const friendsScrollRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const dragAxisRef = useRef<'none' | 'horizontal' | 'vertical' | 'scroll'>('none');
  const [dragOffsetPx, setDragOffsetPx] = useState<number>(0);
  const [verticalDragOffsetPx, setVerticalDragOffsetPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Synchronisation automatique lorsque l'application revient au premier plan un nouveau jour
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setTodayKey(getTodayKey());
        setValidatedDates(loadValidatedDates());
        void supabaseGroup.refreshGroupData();
      }
    };

    const midnightInterval = window.setInterval(() => {
      const currentKey = getTodayKey();
      setTodayKey((prev) => (prev !== currentKey ? currentKey : prev));
    }, 30000);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(midnightInterval);
    };
  }, [supabaseGroup]);

  // Célébration automatique le dernier jour de chaque mois : affiche le/la champion(ne) du groupe avec confettis
  useEffect(() => {
    if (celebratedTierModal || guiltModalState) return;
    if (!supabaseGroup.hasLoadedGroupData) return;
    if (!isLastDayOfMonthKey(todayKey)) return;

    const monthKey = todayKey.slice(0, 7); // "YYYY-MM"
    if (hasCelebratedChampion(monthKey)) return;

    const [yearStr, monthStr] = monthKey.split('-');
    const isJanuaryInverted = monthStr === '01';
    const monthLabel = `${MONTHS_FR[Math.max(0, Number(monthStr) - 1)]} ${yearStr}`;

    let winners: string[] = [];
    let topCount = 0;

    if (isJanuaryInverted) {
      if (supabaseGroup.members.length === 0) return;
      const daysInJan = 31;
      const scored = supabaseGroup.members.map((m) => ({
        userName: m.userName,
        soberCount: Math.max(0, daysInJan - m.monthCount),
      }));
      topCount = scored.reduce(
        (max, m) => (m.soberCount > max ? m.soberCount : max),
        0
      );
      if (topCount <= 0) return;
      winners = scored
        .filter((m) => m.soberCount === topCount)
        .map((m) => m.userName);
    } else {
      topCount = supabaseGroup.members.reduce(
        (max, m) => (m.monthCount > max ? m.monthCount : max),
        0
      );
      if (topCount <= 0) return;
      winners = supabaseGroup.members
        .filter((m) => m.monthCount === topCount)
        .map((m) => m.userName);
    }

    if (winners.length === 0) return;

    markChampionCelebrated(monthKey);
    triggerHaptic([25, 45, 25, 45, 50]);
    launchChampionConfetti();
    setChampionModal({ winners, topCount, monthLabel, isJanuaryInverted });
  }, [
    todayKey,
    supabaseGroup.hasLoadedGroupData,
    supabaseGroup.members,
    celebratedTierModal,
    guiltModalState,
  ]);

  const toggleDateValidation = useCallback(
    (dateKey: string) => {
      setValidatedDates((prev) => {
        const exists = prev.includes(dateKey);
        const isNowValidated = !exists;
        const next = exists ? prev.filter((d) => d !== dateKey) : [...prev, dateKey];
        const uniqueSorted = Array.from(new Set(next)).sort();
        saveValidatedDates(uniqueSorted);
        void supabaseGroup.syncDateToggle(dateKey, isNowValidated);
        return uniqueSorted;
      });
    },
    [supabaseGroup]
  );

  const isTodayValidated = useMemo(
    () => validatedDates.includes(todayKey),
    [validatedDates, todayKey]
  );

  const isTodayJanuary = useMemo(
    () => todayKey.slice(5, 7) === '01',
    [todayKey]
  );

  // Gestion des rappels d'hydratation après 20h via Service Worker
  const reminder = useHydrationReminder({ isTodayValidated, todayKey });

  // Mode sombre / clair respectant la préférence système
  const themeState = useTheme();

  // Calcul de la grille mensuelle du calendrier et compteurs du mois/année affichés
  const calendarData = useMemo(() => {
    const year = displayedDate.getFullYear();
    const month = displayedDate.getMonth();
    const isJanuary = month === 0;
    const now = new Date();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
    const isCurrentYear = year === now.getFullYear();

    const displayedMonthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    const displayedYearPrefix = `${year}-`;
    const displayedMonthCount = validatedDates.filter((d) =>
      d.startsWith(displayedMonthPrefix)
    ).length;
    const displayedYearCount = validatedDates.filter((d) =>
      d.startsWith(displayedYearPrefix)
    ).length;

    // 0 = Dimanche -> converti en Lundi = 0 ... Dimanche = 6
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const startOffset = (firstDayOfMonth + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const emptyCells = Array.from({ length: startOffset }, (_, idx) => idx);
    const dayCells = Array.from({ length: daysInMonth }, (_, idx) => {
      const dayNumber = idx + 1;
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`;
      return {
        dayNumber,
        dateKey,
        isToday: dateKey === todayKey,
        isPastOrToday: dateKey <= todayKey,
        isValidated: validatedDates.includes(dateKey),
      };
    });

    const soberDaysCount = dayCells.filter(
      (c) => c.isPastOrToday && !c.isValidated
    ).length;

    return {
      monthLabel: `${MONTHS_FR[month]} ${year}`,
      monthName: MONTHS_FR[month],
      year,
      isJanuary,
      daysInMonth,
      isCurrentMonth,
      isCurrentYear,
      displayedMonthCount,
      displayedYearCount,
      soberDaysCount,
      emptyCells,
      dayCells,
    };
  }, [displayedDate, validatedDates, todayKey]);

  const handleMainButtonClick = () => {
    // Si un swipe est en cours, ignorer le clic
    if (Math.abs(dragOffsetPx) > 10) return;

    const currentTodayKey = getTodayKey();
    const wasAlreadyValidated = validatedDates.includes(currentTodayKey);
    const isJanToday = currentTodayKey.slice(5, 7) === '01';

    setAnimTrigger((prev) => prev + 1);

    // Mode Janvier inversé : quand on valide une consommation, animation rouge coupable + effets néfastes
    if (isJanToday && !wasAlreadyValidated) {
      const monthPrefix = currentTodayKey.slice(0, 8); // "YYYY-MM-"
      const nextMonthCount =
        validatedDates.filter((d) => d.startsWith(monthPrefix)).length + 1;

      triggerHaptic([60, 40, 60, 40, 90]);
      setIsGuiltShaking(true);
      setGuiltFlashTrigger((prev) => prev + 1);
      window.setTimeout(() => setIsGuiltShaking(false), 580);

      // Choisir une phrase culpabilisante différente de la précédente
      let nextIdx = Math.floor(Math.random() * JANUARY_GUILT_MESSAGES.length);
      if (nextIdx === guiltMessageIndexRef.current) {
        nextIdx = (nextIdx + 1) % JANUARY_GUILT_MESSAGES.length;
      }
      guiltMessageIndexRef.current = nextIdx;
      const chosenMessage = JANUARY_GUILT_MESSAGES[nextIdx];

      window.setTimeout(() => {
        setGuiltModalState({
          message: chosenMessage,
          januaryDrinkCount: nextMonthCount,
        });
      }, 240);

      toggleDateValidation(currentTodayKey);
      return;
    }

    setIsPopAnimating(true);
    window.setTimeout(() => setIsPopAnimating(false), 540);

    // Hors janvier : si l'action valide aujourd'hui, vérifier si un palier mensuel (5, 12, 20, 28) est franchi
    if (!wasAlreadyValidated && !isJanToday) {
      const monthPrefix = currentTodayKey.slice(0, 8); // "YYYY-MM-"
      const nextMonthCount =
        validatedDates.filter((d) => d.startsWith(monthPrefix)).length + 1;
      const crossedTier = TROPHY_TIERS.find(
        (t) => t.targetDays === nextMonthCount && !hasCelebratedTier(monthPrefix, t.id)
      );

      if (crossedTier) {
        markTierCelebrated(monthPrefix, crossedTier.id);
        triggerHaptic([20, 50, 40]);
        launchGoldenConfetti();
        setCelebratedTierModal(crossedTier);
      } else {
        triggerHaptic([12, 30, 18]);
      }
    } else {
      triggerHaptic([12, 30, 18]);
    }

    toggleDateValidation(currentTodayKey);
  };

  const handlePrevMonth = () => {
    triggerHaptic(10);
    setDisplayedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    triggerHaptic(10);
    setDisplayedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleDayClick = (dateKey: string) => {
    if (Math.abs(dragOffsetPx) > 10) return;
    triggerHaptic(10);
    toggleDateValidation(dateKey);
  };

  // --- GESTION DU SWIPE HORIZONTAL & VERTICAL (SANS CONFLIT AVEC LE SCROLL) ---
  const handleSwipeStart = (clientX: number, clientY: number) => {
    touchStartX.current = clientX;
    touchStartY.current = clientY;
    dragAxisRef.current = 'none';
  };

  const handleSwipeMove = (clientX: number, clientY: number) => {
    if (touchStartX.current === null || touchStartY.current === null) return;

    const deltaX = clientX - touchStartX.current;
    const deltaY = clientY - touchStartY.current;

    if (dragAxisRef.current === 'scroll') return;

    if (dragAxisRef.current === 'none') {
      if (Math.abs(deltaX) > 12 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
        dragAxisRef.current = 'horizontal';
        setIsDragging(true);
      } else if (Math.abs(deltaY) > 14 && Math.abs(deltaY) > Math.abs(deltaX) * 1.25) {
        if (currentView === 'trophies') {
          const activeScrollEl =
            trophiesSubView === 'trophies'
              ? trophiesScrollRef.current
              : friendsScrollRef.current;

          const isAtBottom = activeScrollEl
            ? activeScrollEl.scrollTop + activeScrollEl.clientHeight >=
              activeScrollEl.scrollHeight - 8
            : true;
          const isAtTop = activeScrollEl ? activeScrollEl.scrollTop <= 8 : true;

          // Ne déclenche le slide vertical qu'aux extrémités du scroll pour éviter tout bug pendant le défilement
          if (
            (trophiesSubView === 'trophies' && deltaY < 0 && isAtBottom) ||
            (trophiesSubView === 'friends' && deltaY > 0 && isAtTop)
          ) {
            dragAxisRef.current = 'vertical';
            setIsDragging(true);
          } else {
            dragAxisRef.current = 'scroll';
            return;
          }
        } else {
          dragAxisRef.current = 'scroll';
          return;
        }
      } else {
        return;
      }
    }

    if (dragAxisRef.current === 'horizontal') {
      // Résistance élastique aux bords extrêmes (Trophées à gauche, Calendrier à droite)
      if (currentView === 'trophies' && deltaX > 0) {
        setDragOffsetPx(deltaX * 0.25);
      } else if (currentView === 'calendar' && deltaX < 0) {
        setDragOffsetPx(deltaX * 0.25);
      } else {
        setDragOffsetPx(deltaX);
      }
    } else if (dragAxisRef.current === 'vertical' && currentView === 'trophies') {
      if (trophiesSubView === 'trophies' && deltaY > 0) {
        setVerticalDragOffsetPx(0);
      } else if (trophiesSubView === 'friends' && deltaY < 0) {
        setVerticalDragOffsetPx(0);
      } else {
        setVerticalDragOffsetPx(deltaY * 0.75);
      }
    }
  };

  const handleSwipeEnd = () => {
    if (dragAxisRef.current === 'horizontal') {
      const width = containerRef.current?.clientWidth || 360;
      const threshold = Math.min(65, width * 0.18);

      // Depuis les Trophées (panneau de gauche)
      if (currentView === 'trophies') {
        // Glisser vers la gauche -> Accueil
        if (dragOffsetPx < -threshold) {
          triggerHaptic(10);
          setCurrentView('tracker');
        }
      }
      // Depuis l'Accueil (panneau central)
      else if (currentView === 'tracker') {
        // Glisser vers la droite -> Trophées
        if (dragOffsetPx > threshold) {
          triggerHaptic(10);
          setCurrentView('trophies');
        }
        // Glisser vers la gauche -> Calendrier
        else if (dragOffsetPx < -threshold) {
          triggerHaptic(10);
          setDisplayedDate(new Date());
          setCurrentView('calendar');
        }
      }
      // Depuis le Calendrier (panneau de droite)
      else if (currentView === 'calendar') {
        // Glisser vers la droite -> Accueil
        if (dragOffsetPx > threshold) {
          triggerHaptic(10);
          setCurrentView('tracker');
        }
      }
    } else if (dragAxisRef.current === 'vertical' && currentView === 'trophies') {
      const verticalThreshold = 55;
      // Swipe vers le haut depuis Trophées -> ouvre Potes / Cercle
      if (trophiesSubView === 'trophies' && verticalDragOffsetPx < -verticalThreshold) {
        triggerHaptic([10, 20]);
        void supabaseGroup.refreshGroupData();
        setTrophiesSubView('friends');
      }
      // Swipe vers le bas depuis Potes / Cercle -> retour aux Trophées
      else if (trophiesSubView === 'friends' && verticalDragOffsetPx > verticalThreshold) {
        triggerHaptic(10);
        setTrophiesSubView('trophies');
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
    dragAxisRef.current = 'none';
    setIsDragging(false);
    setDragOffsetPx(0);
    setVerticalDragOffsetPx(0);
  };

  const baseTranslatePercent =
    currentView === 'trophies' ? 0 : currentView === 'tracker' ? -33.333333 : -66.666667;
  const baseVerticalTranslatePercent = trophiesSubView === 'trophies' ? 0 : -50;

  return (
    <div
      ref={containerRef}
      onTouchStart={(e) => {
        if (e.touches.length === 1) {
          handleSwipeStart(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches.length === 1) {
          handleSwipeMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={handleSwipeEnd}
      onTouchCancel={handleSwipeEnd}
      onMouseDown={(e) => handleSwipeStart(e.clientX, e.clientY)}
      onMouseMove={(e) => {
        if (touchStartX.current !== null) {
          handleSwipeMove(e.clientX, e.clientY);
        }
      }}
      onMouseUp={handleSwipeEnd}
      onMouseLeave={() => {
        if (touchStartX.current !== null) {
          handleSwipeEnd();
        }
      }}
      className="app-safe-container flex flex-col w-full h-full max-w-[480px] mx-auto select-none overflow-hidden touch-pan-y"
    >
      {/* En-tête discret */}
      <header className="grid grid-cols-[auto_1fr_auto] items-center h-[48px] px-[20px] shrink-0 gap-2">
        <div className="flex items-center gap-1.5 justify-self-start">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setCurrentView(currentView === 'trophies' ? 'tracker' : 'trophies');
            }}
            aria-label={currentView === 'trophies' ? "Retour à l'accueil" : 'Voir les trophées'}
            className={`spring-icon-btn w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              currentView === 'trophies'
                ? 'bg-[#FFD60A] text-[#111111] shadow-[0_2px_8px_rgba(255,214,10,0.35)]'
                : 'bg-[var(--card-subtle)] text-[var(--text-main)] hover:bg-[var(--btn-hover)]'
            }`}
          >
            <Trophy className="w-[17px] h-[17px] stroke-[2.2]" />
          </button>
        </div>

        <h1 className="text-center text-[12px] font-bold tracking-[1.6px] uppercase text-[var(--text-main)] opacity-75 whitespace-nowrap">
          {currentView === 'trophies'
            ? trophiesSubView === 'friends'
              ? 'POTES / CERCLE'
              : 'TROPHÉES'
            : currentView === 'tracker'
            ? "AUJOURD'HUI"
            : 'HISTORIQUE'}
        </h1>

        <div className="flex items-center gap-1.5 justify-self-end">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setDisplayedDate(new Date());
              setCurrentView(currentView === 'calendar' ? 'tracker' : 'calendar');
            }}
            aria-label={currentView === 'calendar' ? "Retour à l'accueil" : 'Voir le calendrier'}
            className={`spring-icon-btn w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              currentView === 'calendar'
                ? 'bg-[#FFD60A] text-[#111111] shadow-[0_2px_8px_rgba(255,214,10,0.35)]'
                : 'bg-[var(--card-subtle)] text-[var(--text-main)] hover:bg-[var(--btn-hover)]'
            }`}
          >
            <CalendarIcon className="w-[17px] h-[17px] stroke-[2.2]" />
          </button>
          <ThemeToggle themeState={themeState} />
          <NotificationReminderModal reminder={reminder} />
          <SupabaseProfileModal
            supabaseGroup={supabaseGroup}
            onTriggerHaptic={triggerHaptic}
          />
        </div>
      </header>

      {/* Piste horizontale de slide (3 écrans : 0 = Trophées ↕ Potes, 1 = Tracker, 2 = Calendrier) */}
      <main className="relative flex-1 w-full overflow-hidden">
        <div
          style={{
            transform: `translate3d(calc(${baseTranslatePercent}% + ${dragOffsetPx}px), 0, 0)`,
            transition: isDragging
              ? 'none'
              : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="flex w-[300%] h-full will-change-transform"
        >
          {/* VUE 0 : SECTION GAUCHE ORGANISÉE (ONGLETS TROPHÉES / POTES + SLIDE FLUIDE) */}
          <section
            aria-hidden={currentView !== 'trophies'}
            className="w-1/3 h-full flex flex-col overflow-hidden"
          >
            {/* Sélecteur segmenté fixe en haut de la section gauche */}
            <div className="w-full px-[18px] pt-1.5 pb-2 shrink-0 flex justify-center">
              <div
                role="tablist"
                aria-label="Sections de gauche"
                className="w-full max-w-[420px] grid grid-cols-2 gap-1 p-1 rounded-[16px] bg-[var(--card-subtle)] border border-[var(--border-subtle)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={trophiesSubView === 'trophies'}
                  onClick={() => {
                    triggerHaptic(10);
                    setTrophiesSubView('trophies');
                  }}
                  className={`h-[36px] rounded-[12px] px-3 text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    trophiesSubView === 'trophies'
                      ? 'bg-[var(--card-bg)] text-[var(--text-main)] shadow-[var(--shadow-btn)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 stroke-[2.3] shrink-0" />
                  <span>Trophées</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={trophiesSubView === 'friends'}
                  onClick={() => {
                    triggerHaptic(10);
                    void supabaseGroup.refreshGroupData();
                    setTrophiesSubView('friends');
                  }}
                  className={`h-[36px] rounded-[12px] px-3 text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    trophiesSubView === 'friends'
                      ? 'bg-[var(--card-bg)] text-[var(--text-main)] shadow-[var(--shadow-btn)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 stroke-[2.3] shrink-0" />
                  <span>
                    Potes
                    {supabaseGroup.members.length > 0
                      ? ` · ${supabaseGroup.members.length}`
                      : ''}
                  </span>
                </button>
              </div>
            </div>

            {/* Piste verticale fluide entre Trophées et Potes */}
            <div className="flex-1 min-h-0 w-full relative overflow-hidden">
              <div
                style={{
                  transform: `translate3d(0, calc(${baseVerticalTranslatePercent}% + ${verticalDragOffsetPx}px), 0)`,
                  transition: isDragging
                    ? 'none'
                    : 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="flex flex-col w-full h-[200%] will-change-transform"
              >
                {/* Étage supérieur : Trophées */}
                <div className="w-full h-1/2 overflow-hidden">
                  <TrophiesView
                    validatedDates={validatedDates}
                    todayKey={todayKey}
                    scrollRef={trophiesScrollRef}
                    onTriggerHaptic={triggerHaptic}
                    onNavigateHome={() => setCurrentView('tracker')}
                    onNavigateCalendar={() => {
                      setDisplayedDate(new Date());
                      setCurrentView('calendar');
                    }}
                  />
                </div>

                {/* Étage inférieur : Vue Potes / Cercle */}
                <div className="w-full h-1/2 overflow-hidden">
                  <FriendsCircleView
                    supabaseGroup={supabaseGroup}
                    todayKey={todayKey}
                    scrollRef={friendsScrollRef}
                    onTriggerHaptic={triggerHaptic}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* VUE 1 : TRACKER PRINCIPAL */}
          <section
            aria-hidden={currentView !== 'tracker'}
            className="w-1/3 h-full px-[24px] flex flex-col items-center justify-center relative"
          >
            {isTodayJanuary && (
              <p
                className={`mb-7 text-[12px] font-bold tracking-[0.4px] text-center transition-colors duration-300 ${
                  isTodayValidated
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {isTodayValidated
                  ? "Mode Janvier · Écart noté aujourd'hui"
                  : "Mode Janvier · Sobre aujourd'hui"}
              </p>
            )}

            <div className="relative flex items-center justify-center">
              {/* Ondes de choc radiales au clic */}
              {animTrigger > 0 && (
                <React.Fragment key={animTrigger}>
                  <span
                    className={`ripple-wave-1 pointer-events-none absolute inset-0 rounded-full ${
                      isTodayJanuary && isTodayValidated
                        ? 'border-[3px] border-red-600/80 bg-red-600/20'
                        : isTodayValidated
                        ? 'border-[3px] border-[#2D1810]/55 bg-[#2D1810]/12'
                        : isTodayJanuary
                        ? 'border-[3px] border-emerald-500/65 bg-emerald-500/15'
                        : 'border-[3px] border-[#FFD60A]/65 bg-[#FFD60A]/15'
                    }`}
                  />
                  <span
                    className={`ripple-wave-2 pointer-events-none absolute inset-0 rounded-full ${
                      isTodayJanuary && isTodayValidated
                        ? 'border-[2px] border-red-500/55'
                        : isTodayValidated
                        ? 'border-[2px] border-[#2D1810]/35'
                        : isTodayJanuary
                        ? 'border-[2px] border-emerald-500/45'
                        : 'border-[2px] border-[#FFD60A]/45'
                    }`}
                  />
                </React.Fragment>
              )}

              <button
                type="button"
                onPointerDown={() => setIsPressingButton(true)}
                onPointerUp={() => setIsPressingButton(false)}
                onPointerLeave={() => setIsPressingButton(false)}
                onPointerCancel={() => setIsPressingButton(false)}
                onClick={handleMainButtonClick}
                aria-label={
                  isTodayValidated
                    ? "Noté pour aujourd'hui. Appuyez pour annuler"
                    : "Valider j'ai bu aujourd'hui"
                }
                className={`main-btn-modern relative z-10 w-[272px] h-[272px] rounded-full flex flex-col items-center justify-center p-[12px] cursor-pointer outline-none overflow-hidden ${
                  isGuiltShaking ? 'animating-guilt' : isPopAnimating ? 'animating-pop' : ''
                } ${
                  isPressingButton ? 'scale-[0.92]' : ''
                } ${
                  isTodayValidated
                    ? isTodayJanuary
                      ? 'bg-[#B91C1C] text-white shadow-[0_22px_50px_-10px_rgba(220,38,38,0.6),0_6px_16px_rgba(0,0,0,0.16),inset_0_0_0_4px_rgba(255,255,255,0.18)]'
                      : 'bg-[#2D1810] text-white shadow-[0_22px_48px_-10px_rgba(45,24,16,0.55),0_6px_16px_rgba(0,0,0,0.12),inset_0_0_0_4px_rgba(255,255,255,0.14)]'
                    : 'bg-[#FFD60A] text-[#111111] shadow-[0_20px_40px_-12px_rgba(255,214,10,0.45),0_4px_12px_rgba(0,0,0,0.03)]'
                }`}
              >
                <div
                  className={`flex flex-col items-center justify-center text-center w-full ${
                    isPopAnimating ? 'btn-content-swap' : ''
                  }`}
                >
                  {USE_CUSTOM_BUTTON_IMAGES &&
                  ((!isTodayValidated && !customImgError.initial) ||
                    (isTodayValidated && !customImgError.validated)) ? (
                    <img
                      src={isTodayValidated ? '/btn-note.png' : '/btn-jai-bu.png'}
                      alt={isTodayValidated ? "Noté pour aujourd'hui" : "J'ai bu aujourd'hui"}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setCustomImgError((prev) => ({
                          ...prev,
                          [isTodayValidated ? 'validated' : 'initial']: true,
                        }))
                      }
                      className="max-w-[225px] max-h-[225px] object-contain pointer-events-none"
                    />
                  ) : (
                    <div
                      className={`font-arial-black flex flex-col items-center justify-center uppercase w-full select-none transition-colors duration-300 ease-out ${
                        isTodayValidated ? 'text-white' : 'text-[#111111]'
                      }`}
                    >
                      <span
                        className={`block whitespace-nowrap ${
                          isTodayValidated
                            ? 'text-[31px] leading-[0.95] tracking-[0.2px]'
                            : 'text-[44px] leading-[0.92] tracking-[0.4px]'
                        }`}
                      >
                        {isTodayValidated ? 'NOTÉ POUR' : 'J’AI BU'}
                      </span>
                      <span
                        className={`block whitespace-nowrap mt-[2px] ${
                          isTodayValidated
                            ? 'text-[25px] leading-[1.0] tracking-[0.1px]'
                            : 'text-[22.5px] leading-[1.0] tracking-[0.2px]'
                        }`}
                      >
                        AUJOURD’HUI
                      </span>
                    </div>
                  )}

                  <span
                    className={`overflow-hidden transition-all duration-300 ease-out text-[11px] leading-[13px] font-bold tracking-[0.4px] ${
                      isTodayValidated
                        ? 'mt-[10px] max-h-[20px] opacity-100 text-white/75'
                        : 'mt-0 max-h-0 opacity-0 text-transparent'
                    }`}
                  >
                    Appuyez pour annuler
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* VUE 2 : CALENDRIER & STATISTIQUES */}
          <section
            aria-hidden={currentView !== 'calendar'}
            className="w-1/3 h-full px-[24px] flex flex-col items-center justify-start pt-[16px]"
          >
            {/* Double compteur haut (dynamique selon le mois / année affichés) */}
            <div className="flex flex-row justify-center items-center gap-[40px] w-full mb-[12px] py-[18px] px-[24px] bg-[var(--card-bg)] rounded-[24px] shadow-[var(--shadow-card)] border border-[var(--border-subtle)] transition-colors duration-200">
              <div className="flex flex-col items-center justify-center text-center min-w-[92px]">
                <span
                  className={`text-[28px] font-extrabold leading-[1.1] mb-[5px] tabular-nums ${
                    calendarData.isJanuary
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-[var(--text-main)]'
                  }`}
                >
                  {calendarData.displayedMonthCount}
                </span>
                <span className="text-[11px] font-bold tracking-[1px] text-[var(--text-muted)] uppercase whitespace-nowrap">
                  {calendarData.isJanuary
                    ? 'BUS · JANVIER'
                    : calendarData.isCurrentMonth
                    ? 'CE MOIS-CI'
                    : calendarData.monthName}
                </span>
              </div>

              <div className="w-[1px] h-[32px] bg-[var(--border-subtle)]" />

              <div className="flex flex-col items-center justify-center text-center min-w-[92px]">
                <span
                  className={`text-[28px] font-extrabold leading-[1.1] mb-[5px] tabular-nums ${
                    calendarData.isJanuary
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[var(--text-main)]'
                  }`}
                >
                  {calendarData.isJanuary
                    ? calendarData.soberDaysCount
                    : calendarData.displayedYearCount}
                </span>
                <span className="text-[11px] font-bold tracking-[1px] text-[var(--text-muted)] uppercase whitespace-nowrap">
                  {calendarData.isJanuary
                    ? 'JOURS SOBRES'
                    : calendarData.isCurrentYear
                    ? 'CETTE ANNÉE'
                    : `EN ${calendarData.year}`}
                </span>
              </div>
            </div>

            {/* Petit bonhomme entre le chiffrage et le calendrier : ouvre les calendriers du groupe */}
            <button
              type="button"
              onClick={() => {
                if (Math.abs(dragOffsetPx) > 10) return;
                triggerHaptic(10);
                void supabaseGroup.refreshGroupData();
                setIsGroupCalendarOpen(true);
              }}
              aria-label="Voir les calendriers des membres du groupe"
              title="Calendriers du groupe"
              className="spring-icon-btn w-[36px] h-[36px] mb-[12px] rounded-full bg-[var(--card-bg)] hover:bg-[var(--btn-hover)] border border-[var(--border-subtle)] shadow-[var(--shadow-btn)] text-[var(--text-main)] flex items-center justify-center cursor-pointer shrink-0"
            >
              <User className="w-[17px] h-[17px] stroke-[2.3]" />
            </button>

            {/* Grille du calendrier */}
            <div className="w-full bg-[var(--card-bg)] rounded-[28px] py-[22px] px-[18px] shadow-[var(--shadow-calendar)] border border-[var(--border-subtle)] transition-colors duration-200">
              <div className="flex items-center justify-between mb-[18px] px-[4px]">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Mois précédent"
                  className="spring-icon-btn w-[40px] h-[40px] rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer active:bg-[var(--btn-hover)]"
                >
                  <ChevronLeft className="w-[18px] h-[18px] stroke-[2.5]" />
                </button>

                <div className="flex flex-col items-center justify-center text-center">
                  <span className="text-[15px] font-extrabold uppercase tracking-[0.6px] text-[var(--text-main)] whitespace-nowrap leading-tight">
                    {calendarData.monthLabel}
                  </span>
                  {calendarData.isJanuary ? (
                    <span className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-bold tabular-nums">
                      <span className="text-red-600 dark:text-red-400">
                        {calendarData.displayedMonthCount} bus
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {calendarData.soberDaysCount} sobre
                        {calendarData.soberDaysCount > 1 ? 's' : ''}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
                      <span className="w-2 h-2 rounded-full bg-[#FFD60A] shrink-0" />
                      <span>
                        {calendarData.displayedMonthCount} jour{calendarData.displayedMonthCount > 1 ? 's' : ''} / {calendarData.daysInMonth}
                      </span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Mois suivant"
                  className="spring-icon-btn w-[40px] h-[40px] rounded-full bg-[var(--card-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer active:bg-[var(--btn-hover)]"
                >
                  <ChevronRight className="w-[18px] h-[18px] stroke-[2.5]" />
                </button>
              </div>

              {/* Jours de la semaine */}
              <div className="grid grid-cols-7 mb-[10px] text-center">
                {WEEKDAYS_FR.map((dayLabel, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-bold text-[var(--text-muted)] py-[4px]"
                  >
                    {dayLabel}
                  </span>
                ))}
              </div>

              {/* Grille des jours du mois */}
              <div className="grid grid-cols-7 gap-y-[8px] gap-x-[4px] justify-items-center">
                {calendarData.emptyCells.map((emptyIdx) => (
                  <div
                    key={`empty-${emptyIdx}`}
                    className="w-[38px] h-[38px] rounded-full pointer-events-none"
                  />
                ))}

                {calendarData.dayCells.map(
                  ({ dayNumber, dateKey, isToday, isPastOrToday, isValidated }) => (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => handleDayClick(dateKey)}
                      aria-label={`${dayNumber} ${calendarData.monthLabel}${
                        calendarData.isJanuary
                          ? isValidated
                            ? ' (bu)'
                            : ' (sans alcool)'
                          : isValidated
                          ? ' (validé)'
                          : ''
                      }`}
                      aria-pressed={isValidated}
                      className={`spring-day-cell w-[38px] h-[38px] rounded-full flex items-center justify-center text-[14px] tabular-nums cursor-pointer relative outline-none ${
                        calendarData.isJanuary
                          ? isValidated
                            ? isToday
                              ? 'bg-[#DC2626] text-white font-extrabold shadow-[inset_0_0_0_2px_#FFFFFF,0_3px_10px_rgba(220,38,38,0.45)]'
                              : 'bg-[#DC2626] text-white font-extrabold shadow-[0_3px_10px_rgba(220,38,38,0.4)]'
                            : isPastOrToday
                            ? isToday
                              ? 'bg-[#16A34A] text-white font-extrabold shadow-[inset_0_0_0_2px_#FFFFFF,0_3px_10px_rgba(22,163,74,0.4)]'
                              : 'bg-[#16A34A] text-white font-extrabold shadow-[0_3px_10px_rgba(22,163,74,0.35)]'
                            : 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 font-bold hover:bg-emerald-500/28'
                          : isValidated
                          ? isToday
                            ? 'bg-[#FFD60A] text-[#111111] font-extrabold shadow-[inset_0_0_0_2px_#111111,0_3px_10px_rgba(255,214,10,0.35)]'
                            : 'bg-[#FFD60A] text-[#111111] font-extrabold shadow-[0_3px_10px_rgba(255,214,10,0.35)]'
                          : isToday
                          ? 'font-bold text-[var(--text-main)] shadow-[inset_0_0_0_1.8px_var(--text-main)]'
                          : 'font-bold text-[var(--text-main)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {dayNumber}
                    </button>
                  )
                )}
              </div>
            </div>

            <p className="mt-[18px] text-center text-[11px] font-semibold text-[var(--text-muted)]">
              Touchez une date pour modifier l&apos;historique
            </p>
          </section>
        </div>
      </main>

      {/* Indicateur discret de pagination / slide en bas */}
      <footer className="flex flex-col items-center justify-center gap-1.5 pt-2 pb-1 shrink-0">
        <div className="flex items-center gap-2">
          {/* Trophées dot */}
          <button
            type="button"
            aria-label="Écran Trophées"
            onClick={() => {
              triggerHaptic(10);
              setCurrentView('trophies');
            }}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              currentView === 'trophies'
                ? 'w-5 bg-[#FFD60A]'
                : 'w-1.5 bg-[var(--text-main)] opacity-20 hover:opacity-60'
            }`}
          />
          {/* Aujourd'hui dot */}
          <button
            type="button"
            aria-label="Écran Aujourd'hui"
            onClick={() => {
              triggerHaptic(10);
              setCurrentView('tracker');
            }}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              currentView === 'tracker'
                ? 'w-5 bg-[var(--text-main)]'
                : 'w-1.5 bg-[var(--text-main)] opacity-20 hover:opacity-60'
            }`}
          />
          {/* Calendrier dot */}
          <button
            type="button"
            aria-label="Écran Calendrier"
            onClick={() => {
              triggerHaptic(10);
              setDisplayedDate(new Date());
              setCurrentView('calendar');
            }}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              currentView === 'calendar'
                ? 'w-5 bg-[var(--text-main)]'
                : 'w-1.5 bg-[var(--text-main)] opacity-20 hover:opacity-60'
            }`}
          />
        </div>
        <span className="text-[10px] font-semibold text-[var(--text-muted)] tracking-wide">
          {currentView === 'trophies'
            ? "Glissez vers la gauche pour Aujourd'hui →"
            : currentView === 'tracker'
            ? '← Trophées (droite) • Calendrier (gauche) →'
            : "Glissez vers la droite pour aujourd'hui"}
        </span>
      </footer>

      {/* Flash rouge coupable sur tout l'écran en janvier */}
      {guiltFlashTrigger > 0 && (
        <div
          key={guiltFlashTrigger}
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at center, rgba(220,38,38,0.08) 25%, rgba(220,38,38,0.48) 100%)',
          }}
          className="guilt-flash-overlay pointer-events-none fixed inset-0 z-40"
        />
      )}

      <JanuaryGuiltModal
        message={guiltModalState?.message || null}
        januaryDrinkCount={guiltModalState?.januaryDrinkCount || 1}
        onConfirmKeep={() => setGuiltModalState(null)}
        onCancelDrink={() => {
          setGuiltModalState(null);
          const currentTodayKey = getTodayKey();
          if (validatedDates.includes(currentTodayKey)) {
            triggerHaptic(10);
            toggleDateValidation(currentTodayKey);
          }
        }}
      />
      <GroupCalendarModal
        isOpen={isGroupCalendarOpen}
        onClose={() => setIsGroupCalendarOpen(false)}
        members={supabaseGroup.members}
        groupId={supabaseGroup.groupId}
        initialDisplayedDate={displayedDate}
        todayKey={todayKey}
        onOpenProfileModal={() => supabaseGroup.setIsModalOpen(true)}
        onTriggerHaptic={triggerHaptic}
      />
      <MonthlyChampionModal
        winners={championModal?.winners || []}
        topCount={championModal?.topCount || 0}
        monthLabel={championModal?.monthLabel || ''}
        isJanuaryInverted={championModal?.isJanuaryInverted}
        onClose={() => setChampionModal(null)}
      />
      <LevelUpModal
        tier={celebratedTierModal}
        onClose={() => setCelebratedTierModal(null)}
      />
      <OfflineIndicator />
    </div>
  );
}
