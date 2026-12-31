'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import type { DashboardItem } from '@/data/dashboard';
import { MONTH_NAMES, TODAY } from '@/data/dashboard';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface CalendarCardProps {
  items: DashboardItem[];
  year: number;
  month: number;
  onChangeMonth: (delta: number) => void;
  onOpenItem: (id: string) => void;
  onAddBlockedRange: (start: string, end: string, note: string) => void;
  onStubAction: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export default function CalendarCard({
  items,
  year,
  month,
  onChangeMonth,
  onOpenItem,
  onAddBlockedRange,
  onStubAction,
}: CalendarCardProps) {
  const [blockOpen, setBlockOpen] = useState(false);
  const [blockStart, setBlockStart] = useState('');
  const [blockEnd, setBlockEnd] = useState('');
  const [blockNote, setBlockNote] = useState('');
  const [blockError, setBlockError] = useState('');

  function handleBlockSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!blockStart || !blockEnd) {
      setBlockError('Select both start and end dates.');
      return;
    }
    if (blockEnd <= blockStart) {
      setBlockError('End date must be after the start date.');
      return;
    }
    onAddBlockedRange(blockStart, blockEnd, blockNote.trim());
    setBlockStart('');
    setBlockEnd('');
    setBlockNote('');
    setBlockError('');
    setBlockOpen(false);
  }
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // Mon = 0
  const gridStart = addDays(firstOfMonth, -startOffset);
  const totalWeeks = Math.ceil((startOffset + daysInMonth) / 7);

  const blockedNights = new Set<string>();
  const bookedNights = new Set<string>();
  const requestNights = new Set<string>();
  const blockedInMonth = new Set<string>();

  for (const item of items) {
    if (item.status === 'cancelled' || item.hiddenFromCal) continue;
    const start = parseIso(item.checkInDate);
    const end = parseIso(item.checkOutDate);
    for (let d = new Date(start); d < end; d = addDays(d, 1)) {
      const iso = toIso(d);
      if (item.status === 'blocked') {
        blockedNights.add(iso);
      }
      if (d.getFullYear() === year && d.getMonth() === month) {
        if (item.status === 'blocked') blockedInMonth.add(iso);
        else if (item.status === 'request') requestNights.add(iso);
        else bookedNights.add(iso);
      }
    }
  }

  const bookedCount = bookedNights.size;
  const pct = Math.round((bookedCount / daysInMonth) * 100);
  const openCount = Math.max(
    0,
    daysInMonth - bookedCount - blockedInMonth.size - requestNights.size
  );

  const colPct = 100 / 7;
  const weeks = Array.from({ length: totalWeeks }, (_, w) => {
    const wkStart = addDays(gridStart, w * 7);
    const wkEnd = addDays(wkStart, 7);

    const days = Array.from({ length: 7 }, (_, c) => {
      const d = addDays(wkStart, c);
      const iso = toIso(d);
      const cls = ['day'];
      if (d.getMonth() !== month) cls.push('out');
      if (iso < TODAY) cls.push('past');
      if (iso === TODAY) cls.push('today');
      if (blockedNights.has(iso)) cls.push('blk');
      return { iso, date: d.getDate(), className: cls.join(' ') };
    });

    const bars = items
      .filter((item) => {
        if (item.status === 'cancelled' || item.hiddenFromCal) return false;
        const s = parseIso(item.checkInDate);
        const e = parseIso(item.checkOutDate);
        if (e < wkStart || s >= wkEnd) return false;
        return e.getTime() !== wkStart.getTime();
      })
      .map((item) => {
        const s = parseIso(item.checkInDate);
        const e = parseIso(item.checkOutDate);
        const cutL = s < wkStart;
        const cutR = e >= wkEnd;
        const startCol = cutL
          ? 0
          : Math.round((s.getTime() - wkStart.getTime()) / 86400000);
        const endCol = cutR
          ? 6
          : Math.round((e.getTime() - wkStart.getTime()) / 86400000);

        const left = cutL ? 0 : (startCol + 0.55) * colPct;
        const right = cutR ? 100 : (endCol + 0.45) * colPct;
        const width = right - left;
        if (width <= 0) return null;

        const cls = ['bar', item.status];
        if (cutL) cls.push('cut-l');
        if (cutR) cls.push('cut-r');

        return {
          key: `${item.id}-${w}`,
          id: item.id,
          className: cls.join(' '),
          left: `${left}%`,
          width: `${width}%`,
          title: `${item.name} · ${item.rangeShort}`,
          label:
            item.status === 'request'
              ? `${item.shortName} · request`
              : item.shortName,
        };
      })
      .filter((b): b is NonNullable<typeof b> => b !== null);

    return { w, days, bars };
  });

  return (
    <section className="card sec" id="calendar">
      <div className="ch">
        <div className="calhead">
          <button
            type="button"
            className="navb"
            aria-label="Previous month"
            onClick={() => onChangeMonth(-1)}
          >
            <ChevronLeftIcon />
          </button>
          <h3>
            {MONTH_NAMES[month]} {year}
          </h3>
          <button
            type="button"
            className="navb"
            aria-label="Next month"
            onClick={() => onChangeMonth(1)}
          >
            <ChevronRightIcon />
          </button>
        </div>
        <div className="legend">
          <span>
            <i style={{ background: 'var(--ok)' }} />
            Staying now
          </span>
          <span>
            <i style={{ background: 'var(--acc)' }} />
            Upcoming
          </span>
          <span>
            <i style={{ background: '#C9CFD7' }} />
            Completed
          </span>
          <span>
            <i
              style={{
                background: 'var(--warnb)',
                border: '1px dashed #D9A458',
              }}
            />
            Request
          </span>
          <span>
            <i style={{ background: '#E3DED2' }} />
            Blocked
          </span>
        </div>
      </div>

      <div className="dows">
        <span>Mon</span>
        <span>Tue</span>
        <span>Wed</span>
        <span>Thu</span>
        <span>Fri</span>
        <span>Sat</span>
        <span>Sun</span>
      </div>

      <div className="weeks">
        {weeks.map((week) => (
          <div className="wk" key={week.w}>
            {week.days.map((day) => (
              <div className={day.className} key={day.iso}>
                <span className="dn">{day.date}</span>
              </div>
            ))}
            {week.bars.map((bar) => (
              <button
                key={bar.key}
                type="button"
                className={bar.className}
                style={{ left: bar.left, width: bar.width }}
                title={bar.title}
                onClick={() => onOpenItem(bar.id)}
              >
                {bar.label}
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="calfoot">
        <span>
          <b>
            {bookedCount} of {daysInMonth} nights booked
          </b>{' '}
          · {pct}% full · {openCount} open
        </span>
        <span>
          Tap a booking to see details ·{' '}
          <button
            type="button"
            className="lnk"
            onClick={() => {
              setBlockOpen((prev) => !prev);
              setBlockError('');
            }}
          >
            Block dates
          </button>{' '}
          ·{' '}
          <button type="button" className="lnk" onClick={onStubAction}>
            Change prices
          </button>
        </span>
      </div>

      {blockOpen && (
        <form className="cal-block-form" onSubmit={handleBlockSubmit}>
          <div className="cal-bf-row">
            <label>
              <span>From</span>
              <input
                type="date"
                value={blockStart}
                onChange={(e) => {
                  setBlockStart(e.target.value);
                  if (blockError) setBlockError('');
                }}
              />
            </label>
            <label>
              <span>To</span>
              <input
                type="date"
                value={blockEnd}
                min={blockStart || undefined}
                onChange={(e) => {
                  setBlockEnd(e.target.value);
                  if (blockError) setBlockError('');
                }}
              />
            </label>
            <label className="cal-bf-note">
              <span>Note (optional)</span>
              <input
                type="text"
                value={blockNote}
                placeholder="e.g. Maintenance"
                onChange={(e) => setBlockNote(e.target.value)}
              />
            </label>
            <div className="cal-bf-acts">
              <button type="submit" className="btn sm">
                Block
              </button>
              <button
                type="button"
                className="btn sm o"
                onClick={() => {
                  setBlockOpen(false);
                  setBlockError('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
          {blockError && <p className="cal-bf-err">{blockError}</p>}
        </form>
      )}
    </section>
  );
}
