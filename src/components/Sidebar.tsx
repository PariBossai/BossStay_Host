'use client';

import type { ReactNode } from 'react';
import {
  CalendarIcon,
  DashboardIcon,
  ListIcon,
  RupeeIcon,
  StarIcon,
} from './Icons';

interface NavEntry {
  id: string;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavEntry[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon /> },
  { id: 'bookings', label: 'Bookings', icon: <ListIcon /> },
  { id: 'earnings', label: 'Earnings', icon: <RupeeIcon /> },
  { id: 'reviews', label: 'Reviews', icon: <StarIcon /> },
];

interface SidebarProps {
  activeSection: string;
  onSelectSection: (id: string) => void;
  onSwitchTravelling: () => void;
}

export default function Sidebar({
  activeSection,
  onSelectSection,
  onSwitchTravelling,
}: SidebarProps) {
  return (
    <aside className="sb">
      <nav aria-label="Dashboard">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-s={item.id}
              className={isActive ? 'on' : undefined}
              aria-current={isActive ? 'true' : undefined}
              onClick={(e) => {
                if (item.id === 'dashboard') {
                  e.preventDefault();
                }
                onSelectSection(item.id);
              }}
            >
              {item.icon}
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="bot">
        <div className="listing">
          <img
            src="/images/goa-pool-view.jpg"
            alt="Casa Assagao pool view"
            width={44}
            height={44}
          />
          <div>
            <b>Casa Assagao</b>
            <small>4-bedroom villa · Assagao, Goa</small>
          </div>
        </div>
        <a
          href="#travelling"
          onClick={(e) => {
            e.preventDefault();
            onSwitchTravelling();
          }}
        >
          Switch to travelling
        </a>
      </div>
    </aside>
  );
}
