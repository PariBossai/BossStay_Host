'use client';

import { useEffect, useRef, useState } from 'react';
import {
  MessageIcon,
  PropertiesIcon,
  SettingsIcon,
  SwitchIcon,
} from './Icons';

interface HostNavbarProps {
  hostName: string;
  hostInitials: string;
  hostAvatarUrl?: string | null;
  hostEmail: string;
  isVerified: boolean;
  profileDone: number;
  profileTotal: number;
  hasListings: boolean;
  unreadMessages?: number;
  onListMyHome: () => void;
  onMyListings: () => void;
  onMessages: () => void;
  onProfileClick: () => void;
  onAccountSettingsClick: () => void;
  onSwitchToTravel: () => void;
  onLogoClick: () => void;
}

function UserOutlineIcon() {
  return (
    <svg
      className="ico"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c1.4-3.6 4-5.5 7-5.5s5.6 1.9 7 5.5" />
    </svg>
  );
}

function MiniChevron() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="hnav-chev"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l7 3v5c0 5-3.4 8.7-7 10-3.6-1.3-7-5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function ShieldAlertIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l7 3v5c0 5-3.4 8.7-7 10-3.6-1.3-7-5-7-10V6l7-3z" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

export default function HostNavbar({
  hostName,
  hostInitials,
  hostAvatarUrl = null,
  hostEmail,
  isVerified,
  profileDone,
  profileTotal,
  hasListings,
  unreadMessages = 2,
  onListMyHome,
  onMyListings,
  onMessages,
  onProfileClick,
  onAccountSettingsClick,
  onSwitchToTravel,
  onLogoClick,
}: HostNavbarProps) {
  const pct =
    profileTotal > 0 ? Math.round((profileDone / profileTotal) * 100) : 0;
  const pctTone = pct >= 100 ? 'ok' : pct >= 60 ? 'mid' : 'low';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  return (
    <header className="hnav" aria-label="Host actions">
      <div className="hnav-in">
        <div className="hnav-left">
          <a
            className="logo hnav-logo"
            href="#today"
            onClick={(e) => {
              e.preventDefault();
              onLogoClick();
            }}
          >
            BossStays
          </a>
        </div>
        <nav className="hnav-right" aria-label="Host toolbar">
          {hasListings && (
            <button
              type="button"
              className="hnav-link hnav-ico-btn"
              onClick={onMyListings}
            >
              <PropertiesIcon />
              <span>My listings</span>
            </button>
          )}

          <button
            type="button"
            className="hnav-link hnav-msg"
            onClick={onMessages}
          >
            <MessageIcon />
            <span>Messages</span>
            {unreadMessages > 0 && (
              <span className="hnav-badge">{unreadMessages}</span>
            )}
          </button>

          <button
            type="button"
            className="hnav-cta"
            onClick={onListMyHome}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>List My Home</span>
          </button>

          <div className="hnav-prof" ref={menuRef}>
            <button
              type="button"
              className="hnav-ava"
              aria-label="Host profile menu"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {hostAvatarUrl ? (
                <img src={hostAvatarUrl} alt={hostName} />
              ) : (
                hostInitials
              )}
            </button>

            {menuOpen && (
              <div className="hnav-menu" role="menu" aria-label="Profile menu">
                <div className="hnav-mhead">
                  <div className="hnav-mava-wrap">
                    <span className="hnav-mava" aria-hidden="true">
                      {hostAvatarUrl ? (
                        <img src={hostAvatarUrl} alt="" />
                      ) : (
                        hostInitials
                      )}
                    </span>
                    <span
                      className={isVerified ? 'hnav-vdot ok' : 'hnav-vdot warn'}
                      title={isVerified ? 'Verified host' : 'Not verified'}
                      aria-hidden="true"
                    >
                      {isVerified ? '✓' : '!'}
                    </span>
                  </div>
                  <div className="hnav-minfo">
                    <b>{hostName}</b>
                    <small>{hostEmail}</small>
                    <span
                      className={
                        isVerified ? 'hnav-ver-pill ok' : 'hnav-ver-pill warn'
                      }
                    >
                      {isVerified ? <ShieldCheckIcon /> : <ShieldAlertIcon />}
                      {isVerified ? 'Verified' : 'Not verified'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="hnav-comp"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onProfileClick();
                  }}
                >
                  <div className="hnav-comp-top">
                    <span>Profile &amp; account completion</span>
                    <strong className={pctTone}>{pct}%</strong>
                  </div>
                  <div className="hnav-comp-track" aria-hidden="true">
                    <i className={pctTone} style={{ width: `${pct}%` }} />
                  </div>
                  <small>
                    {pct >= 100
                      ? 'All profile & account details complete'
                      : `${profileDone} of ${profileTotal} details added · Tap to complete`}
                  </small>
                </button>

                <div className="hnav-mgroup">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onProfileClick();
                    }}
                  >
                    <UserOutlineIcon />
                    <span className="hnav-mlabel">Profile</span>
                    <MiniChevron />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onAccountSettingsClick();
                    }}
                  >
                    <SettingsIcon />
                    <span className="hnav-mlabel">Account setting</span>
                    <MiniChevron />
                  </button>
                </div>

                <div className="hnav-sep" role="separator" />

                <button
                  type="button"
                  role="menuitem"
                  className="hnav-travel"
                  onClick={() => {
                    setMenuOpen(false);
                    onSwitchToTravel();
                  }}
                >
                  <SwitchIcon />
                  <span className="hnav-mlabel">Switch to travel</span>
                  <MiniChevron />
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
