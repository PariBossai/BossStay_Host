'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_CONVERSATIONS,
  INITIAL_ITEMS,
  INITIAL_TODOS,
  type BookingTab,
  type ConversationItem,
  type DashboardItem,
  type HostProfile,
  type PropertyItem,
} from '@/data/dashboard';
import { useHostStore } from '@/lib/hostStore';
import AccountSettingsPage, { type AccountTabId } from './AccountSettingsPage';
import AskBoss from './AskBoss';
import AuthEntryPage, { type NewHostDetails } from './AuthEntryPage';
import BookingsCard from './BookingsCard';
import CalendarCard from './CalendarCard';
import DetailDrawer from './DetailDrawer';
import DevDataPanel from './DevDataPanel';
import EarningsCard from './EarningsCard';
import HostNavbar from './HostNavbar';
import HostOnboarding from './HostOnboarding';
import { CheckIcon } from './Icons';
import ListHomeWizard from './ListHomeWizard';
import MessagesView from './MessagesView';
import ProfileSettingsView from './ProfileSettingsView';
import PropertiesView from './PropertiesView';
import ReviewsAndPerformance from './ReviewsAndPerformance';
import Sidebar from './Sidebar';

type DesignId = 'H1' | 'H2' | 'H3';

const DESIGNS: Array<{ id: DesignId; label: string }> = [
  { id: 'H1', label: 'H1 · Navy sidebar' },
  { id: 'H2', label: 'H2 · Calendar first' },
  { id: 'H3', label: 'H3 · Warm editorial' },
];

const TOP_NAV_ITEMS = [
  { id: 'today', label: 'Today' },
  { id: 'properties', label: 'Properties' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'settings', label: 'Profile & settings' },
  { id: 'messages', label: 'Messages' },
];

const SECTION_IDS = [
  'today',
  'calendar',
  'bookings',
  'messages',
  'earnings',
  'reviews',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatIsoDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return `${SHORT_DAYS[dt.getDay()]} ${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}`;
}

function nightsBetween(startIso: string, endIso: string) {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const s = new Date(sy, (sm || 1) - 1, sd || 1).getTime();
  const e = new Date(ey, (em || 1) - 1, ed || 1).getTime();
  return Math.max(1, Math.round((e - s) / 86400000));
}

export default function HostDashboard() {
  const {
    hydrated,
    store,
    properties,
    hostProfile,
    hostAvatarUrl,
    saveHostProfile,
    setHostAvatar,
    removeHostAvatar,
    saveProperty,
    togglePropertyPublish,
    deleteProperty,
    recordBookingDecision,
    addBlockedDate,
    removeBlockedDate,
    openNewListingWizard,
    updateNewListingDraft,
    closeNewListingWizard,
    discardNewListingDraft,
    openEditWizard,
    updateEditDraft,
    closeEditWizard,
    discardEditDraft,
    clearAllData,
  } = useHostStore();

  const [view, setView] = useState<'auth' | 'onboarding' | 'list-home' | 'dashboard'>(
    'auth'
  );
  const [onboardingMode, setOnboardingMode] = useState<
    'existing-ready' | 'new-list-intro'
  >('existing-ready');
  const [conversations, setConversations] = useState<ConversationItem[]>(
    INITIAL_CONVERSATIONS
  );
  const [activeConvId, setActiveConvId] = useState<string>('c-ananya');
  const [dashPage, setDashPage] = useState<
    'overview' | 'properties' | 'settings' | 'account' | 'messages'
  >('overview');
  const [accountTab, setAccountTab] = useState<AccountTabId>('personal');
  const [publishedHouseName, setPublishedHouseName] = useState<string | null>(
    null
  );
  const signedIn = view === 'dashboard';
  const [design, setDesign] = useState<DesignId>('H1');
  const [todoDoneOverrides, setTodoDoneOverrides] = useState<Record<number, boolean>>({});
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December 2026 (0-indexed)
  const [bkTab, setBkTab] = useState<BookingTab>('upcoming');
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [tipVisible, setTipVisible] = useState(true);
  const [bossOpen, setBossOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didResumeRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  // Derive items from base seed + persisted bookingDecisions + persisted blockedDates
  const items = useMemo<DashboardItem[]>(() => {
    const baseBookings = INITIAL_ITEMS.filter((it) => it.kind !== 'blocked').map(
      (item) => {
        const decision = store.bookingDecisions[item.id];
        if (!decision) return item;
        if (decision.status === 'upcoming') {
          return {
            ...item,
            status: 'upcoming' as const,
            chipLabel: 'Upcoming',
            payoutDate: 'Fri 15 Jan',
            payoutShort: 'Paid Fri 15 Jan',
            note: 'Confirmed booking. 6 past stays, rated 4.9 by hosts.',
          };
        }
        return {
          ...item,
          hiddenFromCal: true,
          hiddenFromList: true,
        };
      }
    );

    const blockedItems: DashboardItem[] = store.blockedDates.map((b) => {
      const startTxt = formatIsoDay(b.checkInDate);
      const endTxt = formatIsoDay(b.checkOutDate);
      return {
        id: b.id,
        kind: 'blocked',
        status: 'blocked',
        chipLabel: 'Blocked',
        shortName: 'Blocked',
        name: b.note ? `Blocked · ${b.note}` : 'Blocked dates',
        subtitle: properties[0]?.name ?? 'Casa Assagao',
        checkInDate: b.checkInDate,
        checkOutDate: b.checkOutDate,
        checkInText: startTxt,
        checkOutText: endTxt,
        rangeShort: `${startTxt} – ${endTxt}`,
        nights: nightsBetween(b.checkInDate, b.checkOutDate),
        note: b.note ?? 'You blocked these nights on your calendar.',
      };
    });

    return [...baseBookings, ...blockedItems];
  }, [store.bookingDecisions, store.blockedDates, properties]);

  const todos = useMemo(() => {
    return INITIAL_TODOS.map((todo, idx) => {
      const decided =
        todo.requestId && store.bookingDecisions[todo.requestId] !== undefined;
      const done =
        idx in todoDoneOverrides
          ? todoDoneOverrides[idx]
          : Boolean(decided || todo.done);
      return { ...todo, done };
    });
  }, [store.bookingDecisions, todoDoneOverrides]);

  // Keep conversation booking statuses synced with persisted bookingDecisions
  const syncedConversations = useMemo<ConversationItem[]>(() => {
    return conversations.map((c) => {
      const dec = store.bookingDecisions[c.bookingId];
      if (!dec) return c;
      if (dec.status === 'upcoming') {
        return { ...c, status: 'upcoming', statusLabel: 'Upcoming' };
      }
      return { ...c, status: 'past', statusLabel: 'Declined' };
    });
  }, [conversations, store.bookingDecisions]);

  // Resume active wizard after hydration so refresh keeps user on their exact step
  useEffect(() => {
    if (!hydrated || didResumeRef.current) return;
    didResumeRef.current = true;
    if (store.editDraft?.active || store.newListingDraft.active) {
      setView('list-home');
    }
  }, [hydrated, store.editDraft, store.newListingDraft.active]);

  const handleSaveProfile = useCallback(
    (next: HostProfile, message = 'Saved (demo)') => {
      saveHostProfile(next);
      showToast(message);
    },
    [saveHostProfile, showToast]
  );

  const handleDataCleared = useCallback(() => {
    setConversations(INITIAL_CONVERSATIONS);
    setTodoDoneOverrides({});
    setDrawerId(null);
    setAccountOpen(false);
    setSignOutConfirmOpen(false);
    setBossOpen(false);
    setView('auth');
    setDashPage('overview');
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('Saved browser data and photos cleared.');
  }, [showToast]);

  const handleOnboardingComplete = useCallback(() => {
    setView('dashboard');
    setDashPage('overview');
    setDesign('H1');
    setActiveSection('dashboard');
    window.history.replaceState(null, '', '#H1');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectNav = useCallback(
    (id: string) => {
      if (id === 'properties') {
        setDashPage('properties');
        setActiveSection('properties');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (id === 'settings') {
        setDashPage('settings');
        setActiveSection('settings');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (id === 'account') {
        setDashPage('account');
        setActiveSection('account');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (id === 'messages') {
        setDashPage('messages');
        setActiveSection('messages');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (id === 'dashboard') {
        setDashPage('overview');
        setActiveSection('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const wasSubpage = dashPage !== 'overview';
      setDashPage('overview');
      setActiveSection(id);
      if (wasSubpage) {
        requestAnimationFrame(() => {
          const target = document.getElementById(id);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        });
      }
    },
    [dashPage]
  );

  const handleOpenChat = useCallback((firstName: string) => {
    const match = conversations.find(
      (c) => c.firstName.toLowerCase() === firstName.toLowerCase()
    );
    if (match) {
      setActiveConvId(match.id);
      setConversations((prev) =>
        prev.map((c) => (c.id === match.id ? { ...c, unread: false } : c))
      );
    }
    setDrawerId(null);
    setDashPage('messages');
    setActiveSection('messages');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [conversations]);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConvId(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: false } : c))
    );
  }, []);

  const handleSendMessage = useCallback((conversationId: string, text: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unread: false,
              lastTime: 'Now',
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'host',
                  text,
                  time: 'Just now',
                },
              ],
            }
          : c
      )
    );
  }, []);

  const handleOpenAddProperty = useCallback(() => {
    openNewListingWizard('properties');
    setView('list-home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [openNewListingWizard]);

  const handleOpenListFromSidebar = useCallback(() => {
    openNewListingWizard(dashPage === 'properties' ? 'properties' : 'dashboard');
    setView('list-home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [dashPage, openNewListingWizard]);

  const handleEditProperty = useCallback(
    (property: PropertyItem) => {
      openEditWizard(property.id, 'properties');
      setView('list-home');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [openEditWizard]
  );

  const handleSaveEditedProperty = useCallback(
    (updated: PropertyItem) => {
      const saved = saveProperty(updated);
      showToast(`${saved.name} updated.`);
    },
    [saveProperty, showToast]
  );

  const handleCompleteListWizard = useCallback(
    (saved: PropertyItem, isEdit: boolean) => {
      if (isEdit) {
        showToast(`${saved.name} updated.`);
        setView('dashboard');
        setDashPage('properties');
        setActiveSection('properties');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      setPublishedHouseName(saved.name);
      setView('dashboard');
      setDashPage('properties');
      setActiveSection('properties');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [showToast]
  );

  useEffect(() => {
    if (!publishedHouseName) return;
    const timer = setTimeout(() => {
      setPublishedHouseName(null);
    }, 3400);
    return () => clearTimeout(timer);
  }, [publishedHouseName]);

  const handleTogglePropertyPublish = useCallback(
    (id: string) => {
      const updated = togglePropertyPublish(id);
      if (!updated) return;
      showToast(
        updated.status === 'published'
          ? `${updated.name} is now published.`
          : `${updated.name} has been unpublished.`
      );
    },
    [togglePropertyPublish, showToast]
  );

  const handleDeleteProperty = useCallback(
    (id: string) => {
      const removed = deleteProperty(id);
      if (!removed) return;
      showToast(`${removed.name} removed.`);
    },
    [deleteProperty, showToast]
  );

  const handleSwitchToTravelling = useCallback(() => {
    setView('auth');
    setDrawerId(null);
    setBossOpen(false);
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleConfirmSignOut = useCallback(async () => {
    await clearAllData();
    setConversations(INITIAL_CONVERSATIONS);
    setTodoDoneOverrides({});
    setSignOutConfirmOpen(false);
    setAccountOpen(false);
    setView('auth');
    setDashPage('overview');
    setDrawerId(null);
    setBossOpen(false);
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('Signed out and cleared browser data.');
  }, [clearAllData, showToast]);

  useEffect(() => {
    function syncFromHash() {
      const h = window.location.hash.replace('#', '');
      if (h === 'H1' || h === 'H2' || h === 'H3') {
        setDesign(h);
      }
    }
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (signOutConfirmOpen) setSignOutConfirmOpen(false);
        else if (drawerId) setDrawerId(null);
        else if (accountOpen) setAccountOpen(false);
        else if (bossOpen) setBossOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [signOutConfirmOpen, drawerId, accountOpen, bossOpen]);

  useEffect(() => {
    if (!signedIn || dashPage !== 'overview') return;

    function handleScroll() {
      if (window.scrollY < 80) {
        setActiveSection('dashboard');
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true });

    if (typeof IntersectionObserver === 'undefined') {
      return () => window.removeEventListener('scroll', handleScroll);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 80) {
          setActiveSection('dashboard');
          return;
        }
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-12% 0px -70% 0px', threshold: 0 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, [design, signedIn, dashPage]);

  const handleNewHostReady = useCallback(
    (details: NewHostDetails) => {
      saveHostProfile({
        ...hostProfile,
        fullName: details.fullName,
        email: details.email,
        phone: details.phone,
      });
      updateNewListingDraft({
        area: details.city,
      });
      setOnboardingMode('new-list-intro');
      setView('onboarding');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [hostProfile, saveHostProfile, updateNewListingDraft]
  );

  if (view === 'list-home') {
    const activeEdit = store.editDraft?.active ? store.editDraft : null;
    const isEditMode = Boolean(activeEdit);
    const activeDraft = activeEdit ?? store.newListingDraft;

    const returnToOrigin = () => {
      if (activeDraft.origin === 'properties') {
        setView('dashboard');
        setDashPage('properties');
        setActiveSection('properties');
      } else if (activeDraft.origin === 'dashboard') {
        setView('dashboard');
      } else {
        setView('onboarding');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    return (
      <>
        <ListHomeWizard
          key={
            isEditMode
              ? `edit-${activeDraft.editingPropertyId ?? 'prop'}`
              : 'create-new'
          }
          mode={isEditMode ? 'edit' : 'new'}
          draft={activeDraft}
          onUpdateDraft={isEditMode ? updateEditDraft : updateNewListingDraft}
          onComplete={handleCompleteListWizard}
          onSaveAndExit={() => {
            if (isEditMode) closeEditWizard();
            else closeNewListingWizard();
            returnToOrigin();
          }}
          onDiscard={() => {
            if (isEditMode) discardEditDraft();
            else discardNewListingDraft();
            showToast(isEditMode ? 'Edit discarded.' : 'Draft discarded.');
            returnToOrigin();
          }}
          onShowToast={showToast}
        />
        <DevDataPanel onCleared={handleDataCleared} />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </>
    );
  }

  if (view === 'auth') {
    return (
      <>
        <AuthEntryPage
          onExistingVerified={() => {
            setOnboardingMode('existing-ready');
            setView('onboarding');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onNewHostReady={handleNewHostReady}
          onShowToast={showToast}
        />
        <DevDataPanel onCleared={handleDataCleared} />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </>
    );
  }

  if (view === 'onboarding') {
    const first =
      hostProfile.fullName.trim().split(/\s+/)[0] || 'Maria';
    return (
      <>
        <HostOnboarding
          mode={onboardingMode}
          hostName={first}
          onDashboardReady={handleOnboardingComplete}
          onStartListing={() => {
            openNewListingWizard('onboarding');
            setView('list-home');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onBackToLogin={() => {
            setView('auth');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
        <DevDataPanel onCleared={handleDataCleared} />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </>
    );
  }

  function handleSelectDesign(next: DesignId) {
    setDesign(next);
    setActiveSection('today');
    window.history.replaceState(null, '', `#${next}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleChangeMonth(delta: number) {
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
  }

  function handleToggleTodo(idx: number) {
    setTodoDoneOverrides((prev) => ({
      ...prev,
      [idx]: !todos[idx]?.done,
    }));
  }

  function handleAcceptRequest(id: string) {
    const target = items.find((x) => x.id === id);
    if (!target || target.status !== 'request') return;

    recordBookingDecision(id, 'upcoming');
    if (drawerId === id) setDrawerId(null);
    showToast(
      `${target.firstName ?? target.shortName}'s booking is confirmed. We've let him know.`
    );
  }

  function handleDeclineRequest(id: string) {
    const target = items.find((x) => x.id === id);
    if (!target || target.status !== 'request') return;

    recordBookingDecision(id, 'declined');
    if (drawerId === id) setDrawerId(null);
    showToast('Request declined. The dates are open again.');
  }

  function handleAddBlockedRange(start: string, end: string, note: string) {
    addBlockedDate({ checkInDate: start, checkOutDate: end, note });
    showToast(`Blocked ${formatIsoDay(start)} – ${formatIsoDay(end)}.`);
  }

  function handleUnblockRange(id: string) {
    removeBlockedDate(id);
    if (drawerId === id) setDrawerId(null);
    showToast('Dates are open again.');
  }

  const todoLeftCount = todos.filter((t) => !t.done).length;
  const activeItem = drawerId
    ? (items.find((x) => x.id === drawerId) ?? null)
    : null;

  const kpisBlock = (
    <div className="kpis">
      <div className="kpi">
        <span className="k">December earnings</span>
        <span className="v">₹7,38,170</span>
        <small>
          after fees · <b>+41%</b> vs last Dec
        </small>
      </div>
      <div className="kpi">
        <span className="k">Nights booked, Dec</span>
        <span className="v">25 of 31</span>
        <small>81% full</small>
      </div>
      <div className="kpi">
        <span className="k">Average a night</span>
        <span className="v">₹29,360</span>
        <small>this month</small>
      </div>
      <div className="kpi">
        <span className="k">Guest rating</span>
        <span className="v">4.92 ★</span>
        <small>38 reviews</small>
      </div>
    </div>
  );

  const stayingCard = (
    <div className="tcard">
      <span className="lab">Staying now</span>
      <div className="who">
        <span className="ava">AK</span>
        <div>
          <b>Ananya Kapoor</b>
          <small>2 adults, 2 children · night 4 of 7</small>
        </div>
      </div>
      <p className="meta">
        Checks out <b>Fri 25 Dec, 11 am</b>
      </p>
      <div className="acts">
        <button
          type="button"
          className="btn sm o"
          onClick={() => handleOpenChat('Ananya')}
        >
          Message
        </button>
        <button type="button" className="lnk" onClick={() => setDrawerId('b5')}>
          Details
        </button>
      </div>
    </div>
  );

  const arrivingCard = (
    <div className="tcard">
      <span className="lab">Arriving next</span>
      <div className="who">
        <span className="ava">RM</span>
        <div>
          <b>Rajiv Menon</b>
          <small>6 guests · 6 nights</small>
        </div>
      </div>
      <p className="meta">
        Checks in <b>Sat 26 Dec, 2 pm</b> · wants early check-in
      </p>
      <div className="acts">
        <button
          type="button"
          className="btn sm o"
          onClick={() => handleOpenChat('Rajiv')}
        >
          Message
        </button>
        <button type="button" className="lnk" onClick={() => setDrawerId('b6')}>
          Details
        </button>
      </div>
    </div>
  );

  const todoCard = (
    <div className="tcard">
      <span className="lab">To do · {todoLeftCount} left</span>
      <ul className="todo">
        {todos.map((todo, idx) => {
          const reqItem = todo.requestId
            ? items.find((x) => x.id === todo.requestId)
            : undefined;
          const showReqButtons =
            reqItem && reqItem.status === 'request' && !todo.done;

          return (
            <li
              key={todo.title}
              className={`${todo.done ? 'done' : ''}${todo.urgent ? ' urgent' : ''}`.trim()}
            >
              <button
                type="button"
                className="bx"
                aria-label={`${todo.done ? 'Mark undone' : 'Mark done'}: ${todo.title}`}
                onClick={() => handleToggleTodo(idx)}
              >
                {todo.done && <CheckIcon />}
              </button>
              <span>
                {todo.title}
                <small>{todo.sub}</small>
                {showReqButtons && (
                  <span className="req">
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => handleAcceptRequest(reqItem.id)}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="btn sm o"
                      onClick={() => handleDeclineRequest(reqItem.id)}
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      className="lnk"
                      onClick={() => setDrawerId(reqItem.id)}
                    >
                      Details
                    </button>
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const calendarSection = (
    <CalendarCard
      items={items}
      year={calYear}
      month={calMonth}
      onChangeMonth={handleChangeMonth}
      onOpenItem={setDrawerId}
      onAddBlockedRange={handleAddBlockedRange}
      onStubAction={() => showToast('Opens in the live site.')}
    />
  );

  const bookingsAndMessages = (
    <div className="row2">
      <BookingsCard
        items={items}
        activeTab={bkTab}
        onTabChange={setBkTab}
        onOpenItem={setDrawerId}
      />

      <section className="card sec" id="messages">
        <div className="ch">
          <h2>Messages</h2>
          <button
            type="button"
            className="lnk"
            onClick={() => handleSelectNav('messages')}
          >
            Open inbox
          </button>
        </div>
        {conversations.slice(0, 3).map((conv) => {
          const last = conv.messages[conv.messages.length - 1];
          return (
            <div
              key={conv.id}
              className={conv.unread ? 'msg unread' : 'msg'}
              tabIndex={0}
              onClick={() => handleOpenChat(conv.firstName)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenChat(conv.firstName);
                }
              }}
            >
              <span className="ava">{conv.initials}</span>
              <div>
                <b>{conv.guestName}</b>
                <p>{last?.text}</p>
              </div>
              <time>{conv.lastTime}</time>
            </div>
          );
        })}
      </section>
    </div>
  );

  const earningsSection = (
    <EarningsCard onStubAction={() => showToast('Opens in the live site.')} />
  );

  const reviewsAndPerformance = (
    <ReviewsAndPerformance
      tipVisible={tipVisible}
      onApplyTip={() => {
        setTipVisible(false);
        showToast('₹24,000 a night set for 10–13 and 18–21 Jan.');
      }}
      onDismissTip={() => setTipVisible(false)}
      onStubAction={() => showToast('Opens in the live site.')}
    />
  );

  const hostFirstName =
    hostProfile.fullName.trim().split(/\s+/)[0] || 'Maria';
  const hostInitials = hostProfile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'MF';

  const unreadMessages = conversations.filter((c) => c.unread).length;

  const isBusinessEntity = hostProfile.verificationType === 'business';
  const isVerified = isBusinessEntity
    ? Boolean(
        hostProfile.identityNumber.trim() &&
          hostProfile.businessName.trim() &&
          hostProfile.gstin.trim() &&
          hostProfile.businessCertificate
      )
    : Boolean(
        hostProfile.identityNumber.trim() && hostProfile.businessName.trim()
      );

  const profileChecks = [
    hostProfile.fullName.trim().length > 0,
    hostProfile.email.trim().length > 0,
    hostProfile.phone.trim().length > 0,
    hostProfile.residenceAddress.trim().length > 0,
    hostProfile.bio.trim().length > 0,
    hostProfile.languages.length > 0,
    Boolean(hostAvatarUrl),
    hostProfile.identityNumber.trim().length > 0,
    hostProfile.businessName.trim().length > 0,
    ...(isBusinessEntity
      ? [
          hostProfile.gstin.trim().length > 0,
          Boolean(hostProfile.businessCertificate),
        ]
      : []),
    Boolean(
      (hostProfile.payoutDetails.bankName.trim() &&
        hostProfile.payoutDetails.bankAccountNumber.trim() &&
        hostProfile.payoutDetails.ifscCode.trim() &&
        hostProfile.payoutDetails.accountHolderName.trim()) ||
        hostProfile.payoutDetails.upiId.trim()
    ),
  ];
  const profileDone = profileChecks.filter(Boolean).length;
  const profileTotal = profileChecks.length;

  const hostNavbar = (
    <HostNavbar
      hostName={hostProfile.fullName}
      hostInitials={hostInitials}
      hostAvatarUrl={hostAvatarUrl}
      hostEmail={hostProfile.email}
      isVerified={isVerified}
      profileDone={profileDone}
      profileTotal={profileTotal}
      hasListings={properties.length > 0}
      unreadMessages={unreadMessages}
      onListMyHome={handleOpenListFromSidebar}
      onMyListings={() => handleSelectNav('properties')}
      onMessages={() => handleSelectNav('messages')}
      onProfileClick={() => handleSelectNav('settings')}
      onAccountSettingsClick={() => {
        setAccountTab('personal');
        handleSelectNav('account');
      }}
      onSwitchToTravel={handleSwitchToTravelling}
      onLogoClick={() => handleSelectNav('dashboard')}
    />
  );

  const messagesContent = (
    <MessagesView
      conversations={syncedConversations}
      selectedId={activeConvId}
      items={items}
      onSelectConversation={handleSelectConversation}
      onSendMessage={handleSendMessage}
      onOpenBooking={setDrawerId}
      onAcceptRequest={handleAcceptRequest}
      onDeclineRequest={handleDeclineRequest}
      onShowToast={showToast}
    />
  );

  const propertiesContent = (
    <PropertiesView
      properties={properties}
      onAddProperty={handleOpenAddProperty}
      onSaveProperty={handleSaveEditedProperty}
      onOpenFullMap={handleEditProperty}
      onTogglePublish={handleTogglePropertyPublish}
      onDeleteProperty={handleDeleteProperty}
      onOpenCalendar={() => handleSelectNav('calendar')}
    />
  );

  const settingsContent = (
    <ProfileSettingsView
      profile={hostProfile}
      avatarUrl={hostAvatarUrl}
      isVerified={isVerified}
      onUploadAvatar={(file) => {
        void setHostAvatar(file).then(() => showToast('Profile photo updated.'));
      }}
      onRemoveAvatar={() => {
        removeHostAvatar();
        showToast('Profile photo removed.');
      }}
      onSave={handleSaveProfile}
    />
  );

  const accountContent = (
    <AccountSettingsPage
      key={accountTab}
      profile={hostProfile}
      initialTab={accountTab}
      onSave={handleSaveProfile}
      onSignOut={() => setSignOutConfirmOpen(true)}
    />
  );

  const topBarNav = (
    <nav aria-label="Dashboard">
      {TOP_NAV_ITEMS.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={activeSection === item.id ? 'on' : undefined}
          onClick={(e) => {
            if (
              item.id === 'properties' ||
              item.id === 'settings' ||
              item.id === 'messages'
            ) {
              e.preventDefault();
            }
            handleSelectNav(item.id);
          }}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );

  return (
    <>
      {/* Design Switcher Bar */}
      <nav className="dsw" aria-label="Designs">
        <span>Host dashboard</span>
        {DESIGNS.map((d) => (
          <a
            key={d.id}
            href={`#${d.id}`}
            className={design === d.id ? 'on' : undefined}
            aria-current={design === d.id ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleSelectDesign(d.id);
            }}
          >
            {d.label}
          </a>
        ))}
      </nav>

      <div id="app">
        {design === 'H1' && (
          <div className={dashPage === 'overview' ? 'H1' : 'H1 full-page'}>
            {dashPage === 'overview' && (
              <Sidebar
                activeSection={activeSection}
                onSelectSection={handleSelectNav}
                onSwitchTravelling={handleSwitchToTravelling}
              />
            )}

            <div className="h1-col">
              {hostNavbar}
              <main className={dashPage === 'messages' ? 'main-inbox' : undefined}>
                {dashPage === 'properties' ? (
                  propertiesContent
                ) : dashPage === 'settings' ? (
                  settingsContent
                ) : dashPage === 'account' ? (
                  accountContent
                ) : dashPage === 'messages' ? (
                  messagesContent
                ) : (
                  <>
                    <div className="greet sec" id="today">
                      <div>
                        <div className="greet-title">
                          <h1>Good afternoon, {hostFirstName}</h1>
                          <button
                            type="button"
                            className={
                              isVerified
                                ? 'greet-vbadge ok'
                                : 'greet-vbadge warn'
                            }
                            title={
                              isVerified
                                ? 'View verification details'
                                : 'Complete identity & business verification'
                            }
                            onClick={() => {
                              setAccountTab('verification');
                              handleSelectNav('account');
                            }}
                          >
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2.2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M12 3l7 3v5c0 5-3.4 8.7-7 10-3.6-1.3-7-5-7-10V6l7-3z" />
                              {isVerified ? (
                                <path d="M9 12l2 2 4-4" />
                              ) : (
                                <path d="M12 8v4M12 16h.01" />
                              )}
                            </svg>
                            <span>
                              {isVerified ? 'Verified' : 'Not verified'}
                            </span>
                          </button>
                        </div>
                        <p>Monday 21 December · Casa Assagao, Goa</p>
                      </div>
                      <button
                        type="button"
                        className="btn o"
                        onClick={() => showToast('Opens in the live site.')}
                      >
                        View listing
                      </button>
                    </div>

                    {kpisBlock}

                    <div className="today">
                      {stayingCard}
                      {arrivingCard}
                      {todoCard}
                    </div>

                    {calendarSection}
                    {bookingsAndMessages}
                    {earningsSection}
                    {reviewsAndPerformance}
                  </>
                )}
              </main>
            </div>
          </div>
        )}

        {design === 'H2' && (
          <div className="H2">
            <header className="top">
              <div className="in">
                <a
                  className="logo"
                  href="#x"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('This opens another page of the site.');
                  }}
                >
                  BossStays<small>Hosting</small>
                </a>
                {topBarNav}
                <div className="r">
                  <span
                    style={{ cursor: 'pointer', color: 'var(--m)' }}
                    onClick={handleSwitchToTravelling}
                  >
                    Switch to travelling
                  </span>
                  <span className="av">{hostInitials}</span>
                </div>
              </div>
            </header>

            <main>
              {dashPage === 'properties' ? (
                propertiesContent
              ) : dashPage === 'settings' ? (
                settingsContent
              ) : dashPage === 'account' ? (
                accountContent
              ) : dashPage === 'messages' ? (
                messagesContent
              ) : (
                <>
                  <div className="hello sec" id="today">
                    <div>
                      <h1>Hello, {hostFirstName}.</h1>
                      <p>Here&apos;s Casa Assagao on Monday 21 December.</p>
                    </div>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => showToast('Opens in the live site.')}
                    >
                      + Block dates
                    </button>
                  </div>

                  <div className="split">
                    {calendarSection}
                    <div className="rail">
                      {stayingCard}
                      {arrivingCard}
                      {todoCard}
                    </div>
                  </div>

                  {kpisBlock}
                  {bookingsAndMessages}
                  {earningsSection}
                  {reviewsAndPerformance}
                </>
              )}
            </main>
          </div>
        )}

        {design === 'H3' && (
          <div className="H3">
            <header className="top">
              <a
                className="logo"
                href="#x"
                onClick={(e) => {
                  e.preventDefault();
                  showToast('This opens another page of the site.');
                }}
              >
                BossStays<small>Hosting</small>
              </a>
              {topBarNav}
            </header>

            <main>
              {dashPage === 'properties' ? (
                propertiesContent
              ) : dashPage === 'settings' ? (
                settingsContent
              ) : dashPage === 'account' ? (
                accountContent
              ) : dashPage === 'messages' ? (
                messagesContent
              ) : (
                <>
                  <div className="lead sec" id="today">
                    <div className="say">
                      <span className="d">Monday, 21 December</span>
                      <h1>
                        Good afternoon, {hostFirstName}. Casa Assagao is{' '}
                        <em>81% booked</em> this December and the Kapoors are
                        settling in nicely.
                      </h1>
                      <div className="stats">
                        <div>
                          <b>₹7,38,170</b>
                          <small>December earnings</small>
                        </div>
                        <div>
                          <b>25 / 31</b>
                          <small>nights booked</small>
                        </div>
                        <div>
                          <b>4.92 ★</b>
                          <small>38 reviews</small>
                        </div>
                      </div>
                    </div>
                    <div className="photo">
                      <img
                        src="/images/goa-pool-view.jpg"
                        alt="Casa Assagao pool view"
                      />
                      <span>
                        <b>Casa Assagao</b>4-bedroom villa · Assagao, Goa
                      </span>
                    </div>
                  </div>

                  <div className="today">
                    {stayingCard}
                    {arrivingCard}
                    {todoCard}
                  </div>

                  {calendarSection}
                  {bookingsAndMessages}
                  {earningsSection}
                  {reviewsAndPerformance}
                </>
              )}
            </main>
          </div>
        )}
      </div>

      {dashPage !== 'messages' && (
        <AskBoss
          open={bossOpen}
          onToggle={() => setBossOpen((prev) => !prev)}
          onClose={() => setBossOpen(false)}
        />
      )}

      <DetailDrawer
        item={activeItem}
        onClose={() => setDrawerId(null)}
        onMessage={(firstName) => handleOpenChat(firstName)}
        onAccept={handleAcceptRequest}
        onDecline={handleDeclineRequest}
        onUnblock={handleUnblockRange}
        onStubAction={() => showToast('Opens in the live site.')}
      />

      {signOutConfirmOpen && (
        <>
          <div
            className="scrim so-scrim"
            onClick={() => setSignOutConfirmOpen(false)}
          />
          <div
            className="so-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="so-title"
          >
            <h3 id="so-title">Sign out and clear browser data?</h3>
            <p>
              Saved listings, drafts, and photos stored in this browser will be
              deleted.
            </p>
            <div className="so-acts">
              <button
                type="button"
                className="btn so-danger"
                onClick={() => void handleConfirmSignOut()}
              >
                Sign out &amp; clear data
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => setSignOutConfirmOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}

      <DevDataPanel onCleared={handleDataCleared} />

      {publishedHouseName && (
        <div
          className="pub-ok-screen"
          role="status"
          aria-live="polite"
          aria-label="Listing published"
        >
          <div className="pub-ok-inner">
            <span className="pub-ok-circle" aria-hidden="true">
              <svg
                width="54"
                height="54"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 13l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <h1>
              A new house &ldquo;{publishedHouseName}&rdquo; has been
              successfully listed
            </h1>
            <p>
              Guests can now discover and book your stay on BossStays.
            </p>
            <button
              type="button"
              className="pub-ok-btn"
              onClick={() => setPublishedHouseName(null)}
            >
              View my listings
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
