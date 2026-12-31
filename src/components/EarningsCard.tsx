'use client';

import { MONTHLY_EARNINGS } from '@/data/dashboard';
import { BankIcon, DownloadIcon } from './Icons';

interface EarningsCardProps {
  onStubAction: () => void;
}

const MONTH_LETTERS = [
  'J',
  'F',
  'M',
  'A',
  'M',
  'J',
  'J',
  'A',
  'S',
  'O',
  'N',
  'D',
  "J'27",
];

export default function EarningsCard({ onStubAction }: EarningsCardProps) {
  const maxVal = Math.max(...MONTHLY_EARNINGS.map((d) => d.value));

  return (
    <section className="card sec" id="earnings">
      <div className="ch">
        <h2>Earnings</h2>
        <button type="button" className="lnk" onClick={onStubAction}>
          <DownloadIcon /> Download statement
        </button>
      </div>

      <div className="earn">
        <div>
          <div className="ebig">
            <span className="k">2026 so far, after fees</span>
            <span className="v">₹43,36,870</span>
            <small>From 61 bookings · 248 nights</small>
          </div>

          <div className="payout">
            <span className="pi">
              <BankIcon />
            </span>
            <div>
              <b>₹2,21,160 on Sun 27 Dec</b>
              Next payout · Rajiv Menon · to HDFC ending 2291
            </div>
          </div>

          <table className="brk">
            <tbody>
              <tr>
                <td>December stays</td>
                <td>₹7,34,000</td>
              </tr>
              <tr>
                <td>Kept from cancellation</td>
                <td>₹27,000</td>
              </tr>
              <tr>
                <td>BossStays host fee (3%)</td>
                <td>−₹22,830</td>
              </tr>
              <tr className="tot">
                <td>You get for December</td>
                <td>₹7,38,170</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <div className="chart">
            {MONTHLY_EARNINGS.map((item, idx) => {
              const cls = ['c'];
              if (item.cur) cls.push('cur');
              if (item.fut) cls.push('fut');
              return (
                <div className={cls.join(' ')} key={idx}>
                  <b>{item.label}</b>
                  <i style={{ height: `${(item.value / maxVal) * 100}%` }} />
                </div>
              );
            })}
          </div>
          <div className="months">
            {MONTH_LETTERS.map((label, idx) => (
              <span key={idx}>{label}</span>
            ))}
          </div>
          <p className="mut" style={{ fontSize: '12.5px', marginTop: '8px' }}>
            Monthly earnings before fees, in lakh. January 2027 shows
            what&apos;s booked so far.
          </p>
        </div>
      </div>
    </section>
  );
}
