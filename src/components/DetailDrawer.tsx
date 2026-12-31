'use client';

import type { DashboardItem } from '@/data/dashboard';

interface DetailDrawerProps {
  item: DashboardItem | null;
  onClose: () => void;
  onMessage: (firstName: string) => void;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onUnblock: (id: string) => void;
  onStubAction: () => void;
}

export default function DetailDrawer({
  item,
  onClose,
  onMessage,
  onAccept,
  onDecline,
  onUnblock,
  onStubAction,
}: DetailDrawerProps) {
  if (!item) return null;

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true">
        <div className="dh">
          <span className={`chip st-${item.status}`}>{item.chipLabel}</span>
          <button type="button" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="db">
          <h3>{item.name}</h3>
          <p className="mut">
            {item.kind === 'blocked' ? item.subtitle : item.guests}
          </p>

          <dl className="dl">
            <dt>Check-in</dt>
            <dd>{item.checkInText}</dd>
            <dt>Check-out</dt>
            <dd>{item.checkOutText}</dd>
            <dt>Nights</dt>
            <dd>{item.nights}</dd>

            {item.kind === 'booking' && (
              <>
                <dt>Stay price</dt>
                <dd>{item.stayPrice}</dd>
                {item.youKeep && (
                  <>
                    <dt>You keep</dt>
                    <dd>{item.youKeep}</dd>
                  </>
                )}
                <dt>BossStays fee (3%)</dt>
                <dd>{item.fee}</dd>
                <dt style={{ color: 'var(--n)', fontWeight: 700 }}>You get</dt>
                <dd style={{ fontSize: '16px' }}>{item.youGet}</dd>
                <dt>Payout</dt>
                <dd>{item.payoutDate}</dd>
              </>
            )}
          </dl>

          <p className="note">{item.note}</p>
        </div>

        <div className="df">
          {item.kind === 'blocked' ? (
            <button
              type="button"
              className="btn o"
              onClick={() => onUnblock(item.id)}
            >
              Unblock nights
            </button>
          ) : item.status === 'request' ? (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => onAccept(item.id)}
              >
                Accept
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => onDecline(item.id)}
              >
                Decline
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => onMessage(item.firstName ?? item.shortName)}
              >
                Message {item.firstName ?? item.shortName}
              </button>
              {item.reviewBtn && (
                <button
                  type="button"
                  className="btn o"
                  onClick={onStubAction}
                >
                  Leave review
                </button>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  );
}
