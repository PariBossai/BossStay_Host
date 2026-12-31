'use client';

import { useEffect, useState } from 'react';

interface HostOnboardingProps {
  mode: 'existing-ready' | 'new-list-intro';
  hostName?: string;
  onDashboardReady: () => void;
  onStartListing: () => void;
  onBackToLogin: () => void;
}

const READY_CHECKS = [
  'Account verified',
  'Bookings and calendar synced',
  'Payouts and messages loaded',
];

function WhiteCheckIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

function HeroLeftPanel({ showNext, onNext }: { showNext?: boolean; onNext?: () => void }) {
  return (
    <aside className={showNext ? 'ob-left ob-left-full' : 'ob-left'}>
      <img
        className="ob-hero-img"
        src="/images/host-welcome-minimal.jpg"
        alt="Calm sunlit boutique villa living space"
      />
      <div className="ob-shade" aria-hidden="true" />

      <div className="ob-brand">
        <span className="ob-logo">BossStays</span>
        <small>FOR HOSTS</small>
      </div>

      <div className={showNext ? 'ob-bottom ob-bottom-full' : 'ob-bottom'}>
        <div className="ob-copy">
          <span className="ob-eyebrow">HOSTING WITH BOSSSTAYS</span>
          <h1>Your home, looked after like ours.</h1>
          <p>
            Bookings, calendar, payouts and guest messages in one place, with
            Ask Boss handling the questions at 2 am.
          </p>
          <div className="ob-stats">
            <div>
              <b>3%</b>
              <small>host fee</small>
            </div>
            <div>
              <b>24 h</b>
              <small>payout after check-in</small>
            </div>
            <div>
              <b>4.9★</b>
              <small>average host rating</small>
            </div>
          </div>
        </div>

        <div className={showNext ? 'ob-steps-row' : undefined}>
          <div className="ob-hero-steps" aria-label="Listing steps">
            <p className="ob-hsteps-title">
              It&apos;s easy to list your home on BossStays
            </p>
            <ol className="ob-hsteps">
              <li>
                <span className="ob-hnum">1</span>
                <div>
                  <b>Tell us about your place</b>
                  <small>Type, location and how many guests it sleeps.</small>
                </div>
              </li>
              <li>
                <span className="ob-hnum">2</span>
                <div>
                  <b>Make it stand out</b>
                  <small>
                    Amenities, at least 5 photos, a title and a description.
                  </small>
                </div>
              </li>
              <li>
                <span className="ob-hnum">3</span>
                <div>
                  <b>Price and publish</b>
                  <small>Smart Pricing or a fixed price, then publish.</small>
                </div>
              </li>
            </ol>
          </div>

          {showNext && onNext && (
            <button type="button" className="ob-next-cta" onClick={onNext}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

export default function HostOnboarding({
  mode,
  hostName = 'Maria',
  onDashboardReady,
  onStartListing,
  onBackToLogin,
}: HostOnboardingProps) {
  const [checkedCount, setCheckedCount] = useState(0);

  useEffect(() => {
    if (mode !== 'existing-ready') {
      setCheckedCount(0);
      return;
    }

    const t1 = setTimeout(() => setCheckedCount(1), 250);
    const t2 = setTimeout(() => setCheckedCount(2), 700);
    const t3 = setTimeout(() => setCheckedCount(3), 1150);
    const tDone = setTimeout(() => onDashboardReady(), 1950);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tDone);
    };
  }, [mode, onDashboardReady]);

  if (mode === 'new-list-intro') {
    return (
      <div className="ob ob-solo">
        <HeroLeftPanel showNext onNext={onStartListing} />
      </div>
    );
  }

  return (
    <div className="ob">
      <HeroLeftPanel />

      <section className="ob-right">
        <div className="ob-topbar">
          <button type="button" className="ob-pill" onClick={onBackToLogin}>
            <span aria-hidden="true">‹</span> Back to sign in
          </button>
        </div>

        <div className="ob-content">
          <div className="ob-step">
            <span className="ob-tag">SIGNED IN</span>
            <h2>Welcome back, {hostName}</h2>
            <p className="ob-sub">Opening your dashboard.</p>

            <ul className="ob-checks">
              {READY_CHECKS.map((label, idx) => {
                const done = idx < checkedCount;
                return (
                  <li key={label} className={done ? 'done' : undefined}>
                    <span className="ob-ck">
                      <WhiteCheckIcon />
                    </span>
                    <span>{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
