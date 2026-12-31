'use client';

import type { BookingTab, DashboardItem } from '@/data/dashboard';

interface BookingsCardProps {
  items: DashboardItem[];
  activeTab: BookingTab;
  onTabChange: (tab: BookingTab) => void;
  onOpenItem: (id: string) => void;
}

function getBookingsForTab(items: DashboardItem[], tab: BookingTab) {
  const bookings = items.filter((x) => x.kind === 'booking' && !x.hiddenFromList);
  if (tab === 'upcoming') {
    return bookings.filter(
      (b) => b.status === 'upcoming' || b.status === 'request'
    );
  }
  if (tab === 'now') {
    return bookings.filter((b) => b.status === 'now');
  }
  if (tab === 'past') {
    return bookings
      .filter((b) => b.status === 'past')
      .sort((a, b) => (a.checkInDate < b.checkInDate ? 1 : -1));
  }
  return bookings.filter((b) => b.status === 'cancelled');
}

export default function BookingsCard({
  items,
  activeTab,
  onTabChange,
  onOpenItem,
}: BookingsCardProps) {
  const tabs: Array<{ id: BookingTab; label: string; count: number }> = [
    {
      id: 'upcoming',
      label: 'Upcoming',
      count: getBookingsForTab(items, 'upcoming').length,
    },
    {
      id: 'now',
      label: 'Staying now',
      count: getBookingsForTab(items, 'now').length,
    },
    {
      id: 'past',
      label: 'Past',
      count: getBookingsForTab(items, 'past').length,
    },
    {
      id: 'cancelled',
      label: 'Cancelled',
      count: getBookingsForTab(items, 'cancelled').length,
    },
  ];

  const rows = getBookingsForTab(items, activeTab);

  return (
    <section className="card sec" id="bookings">
      <div className="ch">
        <h2>Bookings</h2>
        <div className="seg" role="tablist">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={selected ? 'on' : undefined}
                onClick={() => onTabChange(tab.id)}
              >
                {tab.label}
                <em>{tab.count}</em>
              </button>
            );
          })}
        </div>
      </div>

      <table className="bk">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Dates</th>
            <th style={{ textAlign: 'right' }}>You get</th>
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows.map((booking) => (
              <tr
                key={booking.id}
                tabIndex={0}
                onClick={() => onOpenItem(booking.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenItem(booking.id);
                  }
                }}
              >
                <td>
                  <div className="g">
                    <span className="ava">{booking.initials}</span>
                    <div>
                      <b>{booking.name}</b>
                      <small>{booking.guests}</small>
                    </div>
                  </div>
                </td>
                <td>{booking.rangeShort}</td>
                <td className="amt">
                  {booking.youGet}
                  <small>{booking.payoutShort}</small>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3} className="empty">
                No bookings here right now.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
