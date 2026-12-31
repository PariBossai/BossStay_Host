'use client';

import { PERFORMANCE_METRICS, REVIEW_CATEGORIES } from '@/data/dashboard';

interface ReviewsAndPerformanceProps {
  tipVisible: boolean;
  onApplyTip: () => void;
  onDismissTip: () => void;
  onStubAction: () => void;
}

export default function ReviewsAndPerformance({
  tipVisible,
  onApplyTip,
  onDismissTip,
  onStubAction,
}: ReviewsAndPerformanceProps) {
  return (
    <div className="row2">
      <section className="card sec" id="reviews">
        <div className="ch">
          <h2>Reviews</h2>
          <button type="button" className="lnk" onClick={onStubAction}>
            See all 38
          </button>
        </div>

        <div className="rating">
          <span className="big">4.92</span>
          <div>
            <b>★★★★★</b>
            <small className="mut" style={{ display: 'block' }}>
              38 reviews · top 10% of homes in Goa
            </small>
          </div>
        </div>

        <div className="cats">
          {REVIEW_CATEGORIES.map((cat) => (
            <div key={cat.name}>
              <span>{cat.name}</span>
              <i>
                <em style={{ width: `${cat.width}%` }} />
              </i>
              <b>{cat.score}</b>
            </div>
          ))}
        </div>

        <div className="rev">
          <b>Thomas Becker</b> <small>· 17 Dec · ★ 5</small>
          <p>
            &quot;The pool was spotless and Maria&apos;s list of beach shacks
            was better than any guidebook.&quot;
          </p>
        </div>
      </section>

      <section className="card">
        <div className="ch">
          <h2>How you&apos;re doing</h2>
        </div>

        <ul className="perf">
          {PERFORMANCE_METRICS.map((metric) => (
            <li key={metric.label}>
              <span>{metric.label}</span>
              <span>
                <b>{metric.value}</b>{' '}
                {metric.badge && <span className="good">{metric.badge}</span>}
              </span>
            </li>
          ))}
        </ul>

        {tipVisible && (
          <div className="tip" style={{ marginTop: '12px' }}>
            <span className="m">B</span>
            <div>
              January is <b>26% booked</b>. Similar homes nearby are fuller. Try{' '}
              <b>₹24,000</b> a night for 10–13 Jan and 18–21 Jan.
              <div className="acts">
                <button
                  type="button"
                  className="btn sm"
                  onClick={onApplyTip}
                >
                  Apply price
                </button>
                <button
                  type="button"
                  className="lnk"
                  onClick={onDismissTip}
                >
                  Not now
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
