'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ConversationItem, DashboardItem } from '@/data/dashboard';

type MsgFilter = 'all' | 'unread' | 'request' | 'upcoming';

interface MessagesViewProps {
  conversations: ConversationItem[];
  selectedId: string;
  items: DashboardItem[];
  onSelectConversation: (id: string) => void;
  onSendMessage: (conversationId: string, text: string) => void;
  onOpenBooking: (bookingId: string) => void;
  onAcceptRequest: (bookingId: string) => void;
  onDeclineRequest: (bookingId: string) => void;
  onShowToast: (msg: string) => void;
}

const QUICK_REPLIES = [
  'Yes, happy to help!',
  'Pool heater is on till 10 pm',
  'Early check-in works at 11 am',
  'Sending house guide now',
];

export default function MessagesView({
  conversations,
  selectedId,
  items,
  onSelectConversation,
  onSendMessage,
  onOpenBooking,
  onAcceptRequest,
  onDeclineRequest,
  onShowToast,
}: MessagesViewProps) {
  const [filter, setFilter] = useState<MsgFilter>('all');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);

  const unreadCount = conversations.filter((c) => c.unread).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filter === 'unread' && !c.unread) return false;
      if (filter === 'request' && c.status !== 'request') return false;
      if (
        filter === 'upcoming' &&
        c.status !== 'upcoming' &&
        c.status !== 'now'
      ) {
        return false;
      }
      if (!q) return true;
      const lastMsg = c.messages[c.messages.length - 1]?.text ?? '';
      return (
        c.guestName.toLowerCase().includes(q) ||
        lastMsg.toLowerCase().includes(q) ||
        c.dates.toLowerCase().includes(q)
      );
    });
  }, [conversations, filter, search]);

  const active =
    conversations.find((c) => c.id === selectedId) ??
    filtered[0] ??
    conversations[0];

  const booking = active
    ? items.find((item) => item.id === active.bookingId) ?? null
    : null;

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [active?.id, active?.messages.length]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    onSendMessage(active.id, draft.trim());
    setDraft('');
  }

  function handleQuickSend(text: string) {
    if (!active) return;
    onSendMessage(active.id, text);
  }

  const filterTabs: Array<{ id: MsgFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: unreadCount > 0 ? `Unread (${unreadCount})` : 'Unread' },
    { id: 'request', label: 'Requests' },
    { id: 'upcoming', label: 'Upcoming' },
  ];

  return (
    <section className="inbox-page" aria-label="Messages inbox">
      <div className="inbox-shell">
        {/* Left Pane: Conversation List */}
        <aside className="inbox-list">
          <div className="inbox-lhead">
            <div className="inbox-ltitle">
              <h1>Messages</h1>
              {unreadCount > 0 && (
                <span className="inbox-ucount">{unreadCount} unread</span>
              )}
            </div>

            <div className="inbox-search">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guests..."
                aria-label="Search guest messages"
              />
            </div>

            <div className="inbox-filters" role="tablist" aria-label="Filter messages">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  className={filter === tab.id ? 'on' : undefined}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="inbox-items">
            {filtered.length === 0 ? (
              <p className="inbox-empty">No conversations match this filter.</p>
            ) : (
              filtered.map((conv) => {
                const isSelected = active?.id === conv.id;
                const last = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    className={[
                      'inbox-row',
                      isSelected ? 'on' : '',
                      conv.unread ? 'unread' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => onSelectConversation(conv.id)}
                  >
                    <span className="ava">{conv.initials}</span>
                    <span className="inbox-rmain">
                      <span className="inbox-rtop">
                        <b>{conv.guestName}</b>
                        <time>{conv.lastTime}</time>
                      </span>
                      <span className="inbox-rprev">
                        {last?.sender === 'host' ? 'You: ' : ''}
                        {last?.text}
                      </span>
                      <span className={`chip st-${conv.status}`}>
                        {conv.statusLabel}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Center Pane: Active Conversation */}
        {active ? (
          <div className="inbox-chat">
            <header className="inbox-chead">
              <div className="inbox-cguest">
                <span className="ava">{active.initials}</span>
                <div>
                  <div className="inbox-cname">
                    <b>{active.guestName}</b>
                    <span className={`chip st-${active.status}`}>
                      {active.statusLabel}
                    </span>
                  </div>
                  <small>
                    {active.dates} · Casa Assagao
                  </small>
                </div>
              </div>

              <button
                type="button"
                className="btn sm o"
                onClick={() => onOpenBooking(active.bookingId)}
              >
                Details
              </button>
            </header>

            {active.status === 'request' && booking?.status === 'request' && (
              <div className="inbox-reqbar">
                <div>
                  <b>Reservation request · You get {booking.youGet}</b>
                  <small>Reply within 18 hours or it expires.</small>
                </div>
                <div className="inbox-reqacts">
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => onAcceptRequest(booking.id)}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn sm o"
                    onClick={() => onDeclineRequest(booking.id)}
                  >
                    Decline
                  </button>
                </div>
              </div>
            )}

            <div className="inbox-thread" ref={threadRef}>
              {active.messages.map((msg) => (
                <div key={msg.id}>
                  {msg.dateLabel && (
                    <div className="inbox-date">
                      <span>{msg.dateLabel}</span>
                    </div>
                  )}
                  {msg.sender === 'system' ? (
                    <div className="inbox-sys">{msg.text}</div>
                  ) : (
                    <div
                      className={
                        msg.sender === 'host'
                          ? 'inbox-msg me'
                          : 'inbox-msg'
                      }
                    >
                      <div className="inbox-bubble">{msg.text}</div>
                      <small className="inbox-time">
                        {msg.time}
                        {msg.sender === 'host' ? ' · Sent' : ''}
                      </small>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="inbox-quick" aria-label="Quick replies">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => handleQuickSend(qr)}
                >
                  {qr}
                </button>
              ))}
            </div>

            <form className="inbox-composer" onSubmit={handleSubmit}>
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a message to ${active.firstName}...`}
                aria-label={`Write a message to ${active.firstName}`}
              />
              <button
                type="submit"
                className="btn"
                disabled={!draft.trim()}
              >
                Send
              </button>
            </form>
          </div>
        ) : (
          <div className="inbox-chat inbox-none">
            Select a conversation to start messaging.
          </div>
        )}

        {/* Right Pane: Guest & Reservation Details */}
        {active && (
          <aside className="inbox-side" aria-label="Reservation summary">
            <div className="inbox-shead">
              <span className="ava">{active.initials}</span>
              <div>
                <b>{active.guestName}</b>
                <small>{active.guests}</small>
              </div>
            </div>

            <div className="inbox-prop">
              <img src="/images/goa-pool-view.jpg" alt="Casa Assagao" />
              <div>
                <b>Casa Assagao</b>
                <small>4-bedroom villa · Goa</small>
              </div>
            </div>

            {booking && (
              <dl className="inbox-dl">
                <dt>Check-in</dt>
                <dd>{booking.checkInText}</dd>
                <dt>Check-out</dt>
                <dd>{booking.checkOutText}</dd>
                <dt>Nights</dt>
                <dd>{booking.nights}</dd>
                {booking.youGet && (
                  <>
                    <dt>You get</dt>
                    <dd>{booking.youGet}</dd>
                  </>
                )}
              </dl>
            )}

            <div className="inbox-note">
              <span>Host note</span>
              <p>{active.hostNote}</p>
            </div>

            <div className="inbox-sacts">
              <button
                type="button"
                className="btn sm"
                onClick={() =>
                  handleQuickSend(
                    'Wi-Fi: CasaAssagao_5G · Password: GoaSunset2026'
                  )
                }
              >
                Share Wi-Fi details
              </button>
              <button
                type="button"
                className="btn sm o"
                onClick={() =>
                  handleQuickSend(
                    'Check-in guide: Brass lockbox beside the front teak door (code 4418). Parking is inside the gate.'
                  )
                }
              >
                Send check-in guide
              </button>
              <button
                type="button"
                className="lnk"
                onClick={() => {
                  onOpenBooking(active.bookingId);
                  onShowToast(`Viewing details for ${active.guestName}.`);
                }}
              >
                View full booking
              </button>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
