'use client';

import { useMemo } from 'react';

interface WatchRule {
  id: string;
  title: string;
  badge: string;
  badgeKind: 'pos' | 'neg';
  desc: string;
  defaultOn: boolean;
}

const WATCH_RULES: WatchRule[] = [
  {
    id: 'peak',
    title: 'Peak season',
    badge: '+15%',
    badgeKind: 'pos',
    desc: 'High demand weeks, like mid-December to early January',
    defaultOn: true,
  },
  {
    id: 'events',
    title: 'Local events',
    badge: '+25%',
    badgeKind: 'pos',
    desc: 'Festivals and New Year week nearby',
    defaultOn: true,
  },
  {
    id: 'similar',
    title: 'Similar homes',
    badge: '±8%',
    badgeKind: 'pos',
    desc: 'What similar homes nearby were booked for',
    defaultOn: true,
  },
  {
    id: 'weekends',
    title: 'Weekends',
    badge: '+10%',
    badgeKind: 'pos',
    desc: 'Fridays and Saturdays book first',
    defaultOn: true,
  },
  {
    id: 'gaps',
    title: 'Last-minute gaps',
    badge: '−10%',
    badgeKind: 'neg',
    desc: 'Lower empty nights in the next 3 days to fill them',
    defaultOn: true,
  },
  {
    id: 'reviews',
    title: 'Your reviews',
    badge: '+5%',
    badgeKind: 'pos',
    desc: 'Raise prices as your rating builds',
    defaultOn: false,
  },
];

interface NightSeed {
  day: string;
  date: string;
  isEvent?: boolean;
  isPeak: boolean;
  isWeekend: boolean;
  isGap?: boolean;
  similarDelta: number;
}

// 14-day schedule matching the reference (Tue 29 Dec – Mon 11 Jan)
const NIGHT_SEEDS: NightSeed[] = [
  { day: 'Tue', date: '29', isEvent: true, isPeak: true, isWeekend: false, similarDelta: -0.025 },
  { day: 'Wed', date: '30', isEvent: true, isPeak: true, isWeekend: false, similarDelta: -0.005 },
  { day: 'Thu', date: '31', isEvent: true, isPeak: true, isWeekend: false, similarDelta: 0.015 },
  { day: 'Fri', date: '1', isEvent: true, isPeak: true, isWeekend: true, similarDelta: 0.06 },
  { day: 'Sat', date: '2', isPeak: true, isWeekend: true, similarDelta: 0.02 },
  { day: 'Sun', date: '3', isPeak: true, isWeekend: false, similarDelta: 0.02 },
  { day: 'Mon', date: '4', isPeak: true, isWeekend: false, similarDelta: -0.02 },
  { day: 'Tue', date: '5', isPeak: true, isWeekend: false, similarDelta: 0.0 },
  { day: 'Wed', date: '6', isPeak: true, isWeekend: false, similarDelta: 0.02 },
  { day: 'Thu', date: '7', isPeak: false, isWeekend: false, isGap: true, similarDelta: 0.065 },
  { day: 'Fri', date: '8', isPeak: false, isWeekend: true, similarDelta: -0.012 },
  { day: 'Sat', date: '9', isPeak: false, isWeekend: true, similarDelta: 0.012 },
  { day: 'Sun', date: '10', isPeak: false, isWeekend: false, similarDelta: 0.03 },
  { day: 'Mon', date: '11', isPeak: false, isWeekend: false, similarDelta: -0.02 },
];

function SparkleIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l1.6 4.8L18.5 9.5l-4.9 1.7L12 16l-1.6-4.8L5.5 9.5l4.9-1.7L12 3z" />
      <path d="M19 15l.7 2 .3.3 2 .7-2 .7-.3.3-.7 2-.7-2-.3-.3-2-.7 2-.7.3-.3.7-2z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function WhiteCheck() {
  return (
    <svg
      width="12"
      height="12"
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

export interface PricingValue {
  mode: 'smart' | 'fixed';
  basePrice: string;
  weekendPrice: string;
  minPrice: string;
  maxPrice: string;
  rules: Record<string, boolean>;
}

interface SmartPricingStepProps {
  value: PricingValue;
  onChange: (patch: Partial<PricingValue>) => void;
}

const fmtINR = (n: number) => Math.round(n).toLocaleString('en-IN');

export default function SmartPricingStep({
  value,
  onChange,
}: SmartPricingStepProps) {
  const {
    mode,
    basePrice: baseStr,
    weekendPrice: weekendStr,
    minPrice: minStr,
    maxPrice: maxStr,
    rules,
  } = value;

  const base = Math.max(500, Number(baseStr.replace(/\D/g, '')) || 0);
  const minLimit = Math.max(500, Number(minStr.replace(/\D/g, '')) || 0);
  const maxLimit = Math.max(minLimit, Number(maxStr.replace(/\D/g, '')) || minLimit);

  const guestPays = Math.round((base * 1.12 * 1.18) / 10) * 10;
  const hostEarns = Math.round(base * 0.97);

  const forecast = useMemo(() => {
    const nights = NIGHT_SEEDS.map((seed) => {
      let mult = 1;
      if (rules.peak && seed.isPeak) mult += 0.15;
      if (rules.events && seed.isEvent) {
        mult += seed.date === '1' ? 0.25 : 0.155;
      }
      if (rules.weekends && seed.isWeekend) mult += 0.1;
      if (rules.gaps && seed.isGap) mult -= 0.1;
      if (rules.similar) mult += seed.similarDelta;
      if (rules.reviews) mult += 0.05;

      const raw = base * mult;
      const clamped = Math.min(maxLimit, Math.max(minLimit, Math.round(raw / 100) * 100));
      return {
        ...seed,
        price: clamped,
        label: `${(clamped / 1000).toFixed(1)}k`,
      };
    });

    const total = nights.reduce((sum, n) => sum + n.price, 0);
    const avg = Math.round(total / nights.length);
    const diff = total - base * nights.length;
    const maxPrice = Math.max(...nights.map((n) => n.price), 1);

    return { nights, avg, diff, maxPrice };
  }, [base, minLimit, maxLimit, rules]);

  function toggleRule(id: string) {
    onChange({
      rules: {
        ...rules,
        [id]: !rules[id],
      },
    });
  }

  return (
    <div className="lh-wrap sp-wrap">
      <h1>Set your price</h1>
      <p className="lh-sub">
        Choose how your nightly price is set. You can change it, or any single
        date, later.
      </p>

      {/* Mode cards */}
      <div className="sp-modes" role="radiogroup" aria-label="Pricing mode">
        <button
          type="button"
          role="radio"
          aria-checked={mode === 'smart'}
          className={mode === 'smart' ? 'sp-mode on' : 'sp-mode'}
          onClick={() => onChange({ mode: 'smart' })}
        >
          <div className="sp-mode-top">
            <span className="sp-mico dark">
              <SparkleIcon />
            </span>
            <span className="sp-rec">RECOMMENDED</span>
          </div>
          <b>Yes, use Smart Pricing</b>
          <small>
            Boss adjusts your price every day using recent demand, events and
            similar homes, within limits you set.
          </small>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={mode === 'fixed'}
          className={mode === 'fixed' ? 'sp-mode on' : 'sp-mode'}
          onClick={() => onChange({ mode: 'fixed' })}
        >
          <div className="sp-mode-top">
            <span className="sp-mico warm">
              <LockIcon />
            </span>
          </div>
          <b>No, keep a fixed price</b>
          <small>
            One price on weekdays and one on weekends. Nothing changes unless
            you change it.
          </small>
        </button>
      </div>

      {/* Base price card */}
      <div className="sp-card">
        <span className="sp-clab">
          {mode === 'smart'
            ? 'Your base price, the starting point'
            : 'Your weekday nightly price'}
        </span>

        <div className="sp-big-row">
          <div className="sp-big">
            <span>₹</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Base nightly price in rupees"
              value={baseStr}
              onChange={(e) =>
                onChange({
                  basePrice: e.target.value.replace(/\D/g, '').slice(0, 7),
                })
              }
            />
          </div>

          {mode === 'fixed' && (
            <div className="lh-input lh-float-active sp-wknd">
              <label htmlFor="sp-weekend">Weekend price</label>
              <div className="sp-prefix">
                <span>₹</span>
                <input
                  id="sp-weekend"
                  type="text"
                  inputMode="numeric"
                  value={weekendStr}
                  onChange={(e) =>
                    onChange({
                      weekendPrice: e.target.value.replace(/\D/g, '').slice(0, 7),
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>

        <div className="sp-summary">
          <div>
            <small>Guest pays about</small>
            <b>₹{fmtINR(guestPays)}</b>
            <span>with fees and GST</span>
          </div>
          <div>
            <small>You earn</small>
            <b>₹{fmtINR(hostEarns)}</b>
            <span>after the 3% host fee</span>
          </div>
        </div>
      </div>

      {mode === 'smart' && (
        <>
          {/* Price limits */}
          <div className="sp-card">
            <h2>Price limits</h2>
            <p className="sp-desc">Boss never goes outside these.</p>

            <div className="sp-limits">
              <div className="sp-limit-field">
                <label htmlFor="sp-min">Lowest a night</label>
                <div className="sp-prefix">
                  <span>₹</span>
                  <input
                    id="sp-min"
                    type="text"
                    inputMode="numeric"
                    value={minStr}
                    onChange={(e) =>
                      onChange({
                        minPrice: e.target.value.replace(/\D/g, '').slice(0, 7),
                      })
                    }
                  />
                </div>
              </div>

              <div className="sp-limit-field">
                <label htmlFor="sp-max">Highest a night</label>
                <div className="sp-prefix">
                  <span>₹</span>
                  <input
                    id="sp-max"
                    type="text"
                    inputMode="numeric"
                    value={maxStr}
                    onChange={(e) =>
                      onChange({
                        maxPrice: e.target.value.replace(/\D/g, '').slice(0, 7),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* What Boss watches */}
          <div className="sp-card">
            <h2>What Boss watches</h2>
            <p className="sp-desc">
              Pick the market trends that can move your price.
            </p>

            <div className="sp-rules">
              {WATCH_RULES.map((rule) => {
                const on = !!rules[rule.id];
                return (
                  <button
                    key={rule.id}
                    type="button"
                    aria-pressed={on}
                    className={on ? 'sp-rule on' : 'sp-rule'}
                    onClick={() => toggleRule(rule.id)}
                  >
                    <span className="sp-rchk">
                      {on && <WhiteCheck />}
                    </span>
                    <span className="sp-rbody">
                      <span className="sp-rhead">
                        <b>{rule.title}</b>
                        <em
                          className={
                            rule.badgeKind === 'neg' ? 'sp-bdg neg' : 'sp-bdg'
                          }
                        >
                          {rule.badge}
                        </em>
                      </span>
                      <small>{rule.desc}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Your next 14 nights */}
          <div className="sp-card">
            <div className="sp-fhead">
              <div>
                <h2>Your next 14 nights</h2>
                <p className="sp-desc">
                  Estimate from bookings near you in the last 30 days.
                </p>
              </div>
              <div className="sp-favg">
                <b>₹{fmtINR(forecast.avg)}</b>
                <small>average a night</small>
              </div>
            </div>

            <div className="sp-chart" role="img" aria-label="14-night estimated pricing bar chart">
              {forecast.nights.map((night) => {
                const hPct = Math.max(24, (night.price / forecast.maxPrice) * 100);
                return (
                  <div className="sp-col" key={`${night.day}-${night.date}`}>
                    <div className="sp-bar-wrap">
                      <span className="sp-bval">{night.label}</span>
                      <i
                        className={night.isEvent ? 'ev' : undefined}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="sp-day">
                      {night.day}
                      <br />
                      {night.date}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="sp-chart-note">
              {forecast.diff >= 0
                ? `About ₹${fmtINR(forecast.diff)} more over these 14 nights than a fixed ₹${fmtINR(base)}, if they book. Gold bars are nights with a local event.`
                : `About ₹${fmtINR(Math.abs(forecast.diff))} less over these 14 nights than a fixed ₹${fmtINR(base)}. Gold bars are nights with a local event.`}
            </p>
          </div>

          {/* Info note */}
          <div className="sp-note">
            Prices update every morning. You&apos;ll get a note before any
            change of more than 20%, and you can lock any date on your calendar.
          </div>
        </>
      )}
    </div>
  );
}
