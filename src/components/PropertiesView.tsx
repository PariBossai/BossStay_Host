'use client';

import { useMemo, useState } from 'react';
import {
  INITIAL_ITEMS,
  REVIEW_CATEGORIES,
  type PropertyItem,
} from '@/data/dashboard';
import {
  CalendarIcon,
  EyeIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  TrashIcon,
} from './Icons';
import PropertyEditDrawer from './PropertyEditDrawer';

type PropertyFilter = 'all' | 'published' | 'unpublished' | 'bookings' | 'reviews';
type ViewMode = 'grid' | 'list';

interface DetailedReviewItem {
  id: string;
  guestName: string;
  initials: string;
  propertyName: string;
  stayDate: string;
  rating: number;
  categories: string[];
  comment: string;
  hostReply?: string;
}

const STAR_BREAKDOWN = [
  { stars: 5, pct: 95, count: 122 },
  { stars: 4, pct: 4, count: 5 },
  { stars: 3, pct: 1, count: 1 },
  { stars: 2, pct: 0, count: 0 },
  { stars: 1, pct: 0, count: 0 },
];

const DETAILED_REVIEWS: DetailedReviewItem[] = [
  {
    id: 'rv-1',
    guestName: 'Thomas Becker',
    initials: 'TB',
    propertyName: 'Casa Assagao',
    stayDate: 'December 2026',
    rating: 5.0,
    categories: ['Cleanliness', 'Accuracy', 'Communication'],
    comment:
      'The villa looked even better than the photos. Maria welcomed us with fresh tender coconuts, the pool was spotless every morning, and her tips for cafés in Assagao made the whole trip.',
    hostReply: 'Thank you so much, Thomas! You are welcome back anytime.',
  },
  {
    id: 'rv-2',
    guestName: 'Sharma family',
    initials: 'SF',
    propertyName: 'Casa Assagao',
    stayDate: 'December 2026',
    rating: 5.0,
    categories: ['Check-in', 'Cleanliness', 'Location'],
    comment:
      'Effortless check-in even though our flight landed late. Four spacious bedrooms kept everyone comfortable, and the private courtyard was peaceful while still being minutes from great Goan restaurants.',
  },
  {
    id: 'rv-3',
    guestName: 'Leena Abraham',
    initials: 'LA',
    propertyName: 'Casa Assagao',
    stayDate: 'November 2026',
    rating: 5.0,
    categories: ['Communication', 'Value', 'Accuracy'],
    comment:
      'Host replies within minutes on WhatsApp and arranged a fantastic local cook for two dinners. Well worth the price for a group getaway.',
    hostReply: 'Glad you enjoyed the home-cooked Goan fish curry, Leena!',
  },
  {
    id: 'rv-4',
    guestName: 'Meera Iyer',
    initials: 'MI',
    propertyName: 'Casa Assagao',
    stayDate: 'November 2026',
    rating: 4.9,
    categories: ['Location', 'Cleanliness'],
    comment:
      'Calm tree-lined lane in Assagao with zero traffic noise. Housekeeping kept the linens crisp and pool deck tidy every afternoon.',
  },
  {
    id: 'rv-5',
    guestName: 'Rohan Kulkarni',
    initials: 'RK',
    propertyName: 'Casa Assagao',
    stayDate: 'October 2026',
    rating: 5.0,
    categories: ['Check-in', 'Accuracy', 'Communication'],
    comment:
      'Exact directions on the map made arrival simple. Power backup kicked in seamlessly during a brief evening shower and Wi-Fi stayed strong for remote calls.',
  },
  {
    id: 'rv-6',
    guestName: 'Claire Martin',
    initials: 'CM',
    propertyName: 'Casa Assagao',
    stayDate: 'October 2026',
    rating: 4.8,
    categories: ['Value', 'Location', 'Cleanliness'],
    comment:
      'Lovely restored Indo-Portuguese architecture with high ceilings and sunlit verandas. A ten-minute drive to Vagator beach and tons of great bakeries nearby.',
  },
  {
    id: 'rv-7',
    guestName: 'Vikram Rao',
    initials: 'VR',
    propertyName: 'Casa Assagao',
    stayDate: 'September 2026',
    rating: 5.0,
    categories: ['Accuracy', 'Check-in', 'Value'],
    comment:
      'Everything matched the listing down to the board games and fully stocked kitchen. Ideal for a relaxed long weekend with family.',
  },
  {
    id: 'rv-8',
    guestName: 'Sofia Rossi',
    initials: 'SR',
    propertyName: 'Casa Assagao',
    stayDate: 'August 2026',
    rating: 4.9,
    categories: ['Communication', 'Cleanliness', 'Location'],
    comment:
      'Truly warm hospitality from start to finish. Our kids practically lived in the private pool and we loved morning coffee under the arched veranda.',
  },
];

interface AllBookingRow {
  id: string;
  index: number;
  guestName: string;
  initials: string;
  guestsText: string;
  propertyName: string;
  dates: string;
  nights: number;
  status: 'now' | 'upcoming' | 'past' | 'request' | 'cancelled';
  statusLabel: string;
  amount: string;
}

const EXTRA_GUESTS = [
  'Aarav Mehta', 'Divya Nair', 'Rohan Kulkarni', 'Meera Iyer', 'Vikram Rao',
  'Sanya Malhotra', 'Karan Singh', 'Pooja Deshmukh', 'Nikhil Bansal', 'Riya Chatterjee',
  'Siddharth Jain', 'Tanya Kapoor', 'Arjun Verma', 'Ishita Sen', 'Varun Khanna',
  'Nandini Menon', 'Dev Patel', 'Shreya Gupta', 'Aditya Joshi', 'Kavya Reddy',
  'Daniel Brooks', 'Claire Martin', 'Lukas Weber', 'Hannah Reid', 'Omar Farooq',
  'Yuki Tanaka', 'Sofia Rossi', 'Liam Carter', 'Aisha Khan', 'Pranav Sawant',
  'Sneha Bhat', 'Rishi Tiwari',
];

const SHORT_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
}

function formatRange(start: Date, end: Date) {
  const sameYear = start.getFullYear() === end.getFullYear();
  const s = `${start.getDate()} ${SHORT_MON[start.getMonth()]}`;
  const e = `${end.getDate()} ${SHORT_MON[end.getMonth()]} ${end.getFullYear()}`;
  return sameYear ? `${s} – ${e}` : `${s} ${start.getFullYear()} – ${e}`;
}

function buildAllPropertyBookings(properties: PropertyItem[]): AllBookingRow[] {
  const rows: AllBookingRow[] = [];
  const seeded = INITIAL_ITEMS.filter((it) => it.kind === 'booking');
  let guestCursor = 0;

  for (const prop of properties) {
    if (prop.bookings <= 0) continue;

    for (let i = 0; i < prop.bookings; i++) {
      if (prop.id === 'p1' && i < seeded.length) {
        const s = seeded[i];
        rows.push({
          id: `${prop.id}-${s.id}`,
          index: rows.length + 1,
          guestName: s.name,
          initials: s.initials ?? toInitials(s.name),
          guestsText: s.guests ?? '2 guests',
          propertyName: prop.name,
          dates: s.rangeShort,
          nights: s.nights,
          status: s.status === 'blocked' ? 'past' : s.status,
          statusLabel: s.chipLabel,
          amount: s.stayPrice ?? `₹${(prop.pricePerNight * s.nights).toLocaleString('en-IN')}`,
        });
        continue;
      }

      const name = EXTRA_GUESTS[guestCursor % EXTRA_GUESTS.length];
      guestCursor++;
      const nights = 2 + ((i + prop.name.length) % 4);
      const guestCount = 2 + ((i * 3) % Math.max(2, Math.min(prop.sleeps, 6) - 1));
      const end = new Date(2026, 10, 28 - i * 8);
      const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - nights);
      const isCancelled = i === 17 || i === 29;
      const nightly = prop.pricePerNight - ((i % 3) * 1000);
      const total = Math.max(5000, nightly * nights);

      rows.push({
        id: `${prop.id}-hist-${i}`,
        index: rows.length + 1,
        guestName: name,
        initials: toInitials(name),
        guestsText: `${guestCount} guests`,
        propertyName: prop.name,
        dates: formatRange(start, end),
        nights,
        status: isCancelled ? 'cancelled' : 'past',
        statusLabel: isCancelled ? 'Cancelled' : 'Completed',
        amount: `₹${total.toLocaleString('en-IN')}`,
      });
    }
  }

  return rows;
}

interface PropertiesViewProps {
  properties: PropertyItem[];
  onAddProperty: () => void;
  onSaveProperty: (updated: PropertyItem) => void;
  onOpenFullMap?: (property: PropertyItem) => void;
  onTogglePublish: (id: string) => void;
  onDeleteProperty: (id: string) => void;
  onOpenCalendar: () => void;
}

const fmtINR = (n: number) => n.toLocaleString('en-IN');

function GridIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function RowsIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function SearchIcon() {
  return (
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
  );
}

export default function PropertiesView({
  properties,
  onAddProperty,
  onSaveProperty,
  onOpenFullMap,
  onTogglePublish,
  onDeleteProperty,
  onOpenCalendar,
}: PropertiesViewProps) {
  const [filter, setFilter] = useState<PropertyFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewCategory, setReviewCategory] = useState<string>('All');
  const [editing, setEditing] = useState<PropertyItem | null>(null);
  const [deleting, setDeleting] = useState<PropertyItem | null>(null);
  const [previewing, setPreviewing] = useState<PropertyItem | null>(null);

  const totalProperties = properties.length;
  const activeListings = properties.filter(
    (p) => p.status === 'published'
  ).length;
  const pausedListings = properties.filter(
    (p) => p.status === 'unpublished'
  ).length;
  const totalBookings = properties.reduce((sum, p) => sum + p.bookings, 0);
  const rated = properties.filter((p) => p.rating !== undefined);
  const avgRating =
    rated.length > 0
      ? (
          rated.reduce((sum, p) => sum + (p.rating ?? 0), 0) / rated.length
        ).toFixed(2)
      : '—';

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((p) => {
      if (
        filter !== 'all' &&
        filter !== 'bookings' &&
        filter !== 'reviews' &&
        p.status !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
      );
    });
  }, [properties, filter, search]);

  const totalReviews = properties.reduce((sum, p) => sum + (p.reviews ?? 0), 0);

  const visibleReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    return DETAILED_REVIEWS.filter((r) => {
      if (reviewCategory !== 'All' && !r.categories.includes(reviewCategory)) {
        return false;
      }
      if (!q) return true;
      return (
        r.guestName.toLowerCase().includes(q) ||
        r.propertyName.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q) ||
        r.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [reviewSearch, reviewCategory]);

  const allBookings = useMemo(
    () => buildAllPropertyBookings(properties),
    [properties]
  );

  const visibleBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    if (!q) return allBookings;
    return allBookings.filter(
      (b) =>
        b.guestName.toLowerCase().includes(q) ||
        b.propertyName.toLowerCase().includes(q) ||
        b.dates.toLowerCase().includes(q) ||
        b.statusLabel.toLowerCase().includes(q)
    );
  }, [allBookings, bookingSearch]);

  return (
    <section className="ml-page" aria-label="My listings">
      {/* Header */}
      <div className="ml-head">
        <div>
          <h1>My listings</h1>
          <p>
            Manage your homes, nightly pricing, availability and guest previews.
          </p>
        </div>
        <button type="button" className="ml-add" onClick={onAddProperty}>
          + Create listing
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="ml-stats" role="group" aria-label="Listing summary filters">
        <button
          type="button"
          className={filter === 'all' ? 'ml-stat ml-stat-btn on' : 'ml-stat ml-stat-btn'}
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          <span>Total listings</span>
          <b>{totalProperties}</b>
        </button>
        <button
          type="button"
          className={filter === 'published' ? 'ml-stat ml-stat-btn on' : 'ml-stat ml-stat-btn'}
          aria-pressed={filter === 'published'}
          onClick={() => setFilter((prev) => (prev === 'published' ? 'all' : 'published'))}
        >
          <span>Listed &amp; live</span>
          <b>{activeListings}</b>
        </button>
        <button
          type="button"
          className={filter === 'unpublished' ? 'ml-stat ml-stat-btn on' : 'ml-stat ml-stat-btn'}
          aria-pressed={filter === 'unpublished'}
          onClick={() => setFilter((prev) => (prev === 'unpublished' ? 'all' : 'unpublished'))}
        >
          <span>Paused</span>
          <b>{pausedListings}</b>
        </button>
        <button
          type="button"
          className={filter === 'bookings' ? 'ml-stat ml-stat-btn on' : 'ml-stat ml-stat-btn'}
          aria-pressed={filter === 'bookings'}
          onClick={() => setFilter((prev) => (prev === 'bookings' ? 'all' : 'bookings'))}
        >
          <span>Total bookings</span>
          <b>{totalBookings}</b>
        </button>
        <button
          type="button"
          className={filter === 'reviews' ? 'ml-stat ml-stat-btn on' : 'ml-stat ml-stat-btn'}
          aria-pressed={filter === 'reviews'}
          onClick={() => setFilter((prev) => (prev === 'reviews' ? 'all' : 'reviews'))}
        >
          <span>Average rating</span>
          <b>
            {avgRating}
            {avgRating !== '—' && <em aria-hidden="true"> ★</em>}
          </b>
        </button>
      </div>

      {/* Toolbar */}
      <div className="ml-toolbar">
        <div className="ml-tleft">
          {filter === 'bookings' ? (
            <div className="ml-search">
              <SearchIcon />
              <input
                type="search"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search guest, property, or date..."
                aria-label="Search bookings"
              />
            </div>
          ) : filter === 'reviews' ? (
            <div className="ml-search">
              <SearchIcon />
              <input
                type="search"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder="Search guest, review, or category..."
                aria-label="Search reviews"
              />
            </div>
          ) : (
            <div className="ml-search">
              <SearchIcon />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or location..."
                aria-label="Search listings"
              />
            </div>
          )}
        </div>

        {filter === 'bookings' ? (
          <div className="ml-bk-meta">
            <span>
              Showing <b>{visibleBookings.length}</b> of <b>{allBookings.length}</b> bookings
            </span>
            <button
              type="button"
              className="ml-rlink"
              onClick={() => setFilter('all')}
            >
              Back to listings
            </button>
          </div>
        ) : filter === 'reviews' ? (
          <div className="ml-bk-meta">
            <span>
              <b>{avgRating} ★</b> · <b>{totalReviews}</b> total reviews
            </span>
            <button
              type="button"
              className="ml-rlink"
              onClick={() => setFilter('all')}
            >
              Back to listings
            </button>
          </div>
        ) : (
          <div className="ml-vtoggle" role="group" aria-label="Layout view">
            <button
              type="button"
              className={viewMode === 'list' ? 'on' : undefined}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
            >
              <RowsIcon />
            </button>
            <button
              type="button"
              className={viewMode === 'grid' ? 'on' : undefined}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
            >
              <GridIcon />
            </button>
          </div>
        )}
      </div>

      {/* Detailed Reviews View */}
      {filter === 'reviews' ? (
        <div className="ml-rv-wrap">
          <div className="ml-rv-summary">
            <div className="ml-rv-overall">
              <div className="ml-rv-big">
                <b>{avgRating}</b>
                <span aria-hidden="true">★</span>
              </div>
              <p>{totalReviews} verified guest reviews</p>

              <div className="ml-rv-stars" aria-label="Star distribution">
                {STAR_BREAKDOWN.map((row) => (
                  <div className="ml-rv-srow" key={row.stars}>
                    <span>{row.stars} ★</span>
                    <div className="ml-rv-track">
                      <i style={{ width: `${row.pct}%` }} />
                    </div>
                    <small>{row.count}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="ml-rv-cats">
              <h3>Review categories</h3>
              <div className="ml-rv-cgrid">
                {REVIEW_CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    className={
                      reviewCategory === cat.name
                        ? 'ml-rv-cat on'
                        : 'ml-rv-cat'
                    }
                    aria-pressed={reviewCategory === cat.name}
                    onClick={() =>
                      setReviewCategory((prev) =>
                        prev === cat.name ? 'All' : cat.name
                      )
                    }
                  >
                    <div className="ml-rv-ctop">
                      <span>{cat.name}</span>
                      <b>{cat.score}</b>
                    </div>
                    <div className="ml-rv-track">
                      <i style={{ width: `${cat.width}%` }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ml-rv-filterbar" role="group" aria-label="Filter reviews by category">
            {['All', ...REVIEW_CATEGORIES.map((c) => c.name)].map((cat) => (
              <button
                key={cat}
                type="button"
                className={reviewCategory === cat ? 'ml-fpill on' : 'ml-fpill'}
                aria-pressed={reviewCategory === cat}
                onClick={() => setReviewCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {visibleReviews.length === 0 ? (
            <div className="ml-empty">
              <h3>No reviews match</h3>
              <p>Try clearing your search or choosing All categories.</p>
            </div>
          ) : (
            <div className="ml-rv-list">
              {visibleReviews.map((rv) => (
                <article className="ml-rv-card" key={rv.id}>
                  <div className="ml-rv-chead">
                    <div className="ml-bk-guest">
                      <span className="ml-bk-ava" aria-hidden="true">
                        {rv.initials}
                      </span>
                      <div>
                        <b>{rv.guestName}</b>
                        <small>
                          {rv.propertyName} · {rv.stayDate}
                        </small>
                      </div>
                    </div>
                    <span className="ml-rv-score">
                      <em>★</em> {rv.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="ml-rv-text">{rv.comment}</p>

                  <div className="ml-rv-tags">
                    {rv.categories.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  {rv.hostReply && (
                    <div className="ml-rv-reply">
                      <b>Your reply:</b> {rv.hostReply}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      ) : filter === 'bookings' ? (
        visibleBookings.length === 0 ? (
          <div className="ml-empty">
            <h3>No bookings found</h3>
            <p>Try clearing your search to see all {allBookings.length} bookings.</p>
          </div>
        ) : (
          <div className="ml-bktable-wrap">
            <table className="ml-bktable" aria-label="All bookings">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Guest</th>
                  <th>Property</th>
                  <th>Dates</th>
                  <th>Status</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {visibleBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="idx">{b.index}</td>
                    <td>
                      <div className="ml-bk-guest">
                        <span className="ml-bk-ava" aria-hidden="true">
                          {b.initials}
                        </span>
                        <div>
                          <b>{b.guestName}</b>
                          <small>{b.guestsText}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="ml-bk-prop">{b.propertyName}</span>
                    </td>
                    <td>
                      <div className="ml-bk-dates">
                        <b>{b.dates}</b>
                        <small>
                          {b.nights} {b.nights === 1 ? 'night' : 'nights'}
                        </small>
                      </div>
                    </td>
                    <td>
                      <span className={`chip st-${b.status}`}>{b.statusLabel}</span>
                    </td>
                    <td className="num">
                      <b>{b.amount}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : visible.length === 0 ? (
        <div className="ml-empty">
          <h3>No listings found</h3>
          <p>
            {properties.length === 0
              ? 'List your first home on BossStays to start welcoming guests.'
              : 'Try clearing your search or choosing a different status filter.'}
          </p>
          {properties.length === 0 && (
            <button type="button" className="btn" onClick={onAddProperty}>
              + Create listing
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="ml-grid">
          {visible.map((prop) => {
            const isPub = prop.status === 'published';
            const isNew = Boolean(prop.isNew);
            return (
              <article
                className={isNew ? 'ml-card is-new' : 'ml-card'}
                key={prop.id}
              >
                <div className="ml-media">
                  <img src={prop.image} alt={prop.name} />
                  <span className={isPub ? 'ml-status pub' : 'ml-status unpub'}>
                    <i />
                    {isPub ? 'Listed' : 'Unlisted'}
                  </span>
                  {isNew && (
                    <span className="ml-new-float">
                      <i />
                      New listing
                    </span>
                  )}
                  <button
                    type="button"
                    className="ml-del-corner"
                    aria-label={`Delete ${prop.name}`}
                    title="Delete"
                    onClick={() => setDeleting(prop)}
                  >
                    <TrashIcon />
                  </button>
                  <div className="ml-chips ml-chips-below">
                    {prop.smartPricing && (
                      <span className="ml-tag">Smart Pricing</span>
                    )}
                    {prop.instantBook && (
                      <span className="ml-tag">Instant Book</span>
                    )}
                  </div>
                </div>

                <div className="ml-cover-bar">
                  <button
                    type="button"
                    className="ml-eye-below"
                    aria-label={`Preview ${prop.name}`}
                    title="Preview"
                    onClick={() => setPreviewing(prop)}
                  >
                    <EyeIcon />
                  </button>
                </div>

                <div className="ml-body">
                  <div className="ml-trow">
                    <h3>{prop.name}</h3>
                    {prop.rating !== undefined && prop.reviews !== undefined ? (
                      <span className="ml-rate">
                        <em>★</em> {prop.rating.toFixed(2)}{' '}
                        <small>({prop.reviews})</small>
                      </span>
                    ) : (
                      <span className="ml-rate new">New</span>
                    )}
                  </div>

                  <p className="ml-loc">
                    {prop.type} · {prop.location}
                  </p>
                  <p className="ml-specs">
                    {prop.sleeps} guests · {prop.bedrooms} bedrooms ·{' '}
                    {prop.bathrooms} baths · {prop.bookings} bookings
                  </p>

                  <div className="ml-strip">
                    {isPub && prop.nextStay ? (
                      <>
                        <span>
                          <b>Next stay:</b> {prop.nextStay}
                        </span>
                        <span className="ml-occ">
                          {prop.occupancyPct ?? 0}% Dec booked
                        </span>
                      </>
                    ) : isPub ? (
                      <span>Live and open for guest bookings.</span>
                    ) : (
                      <span>
                        Unlisted · Publish to start receiving bookings.
                      </span>
                    )}
                  </div>

                  <div className="ml-foot">
                    <div className="ml-price">
                      <b>₹{fmtINR(prop.pricePerNight)}</b>
                      <span>/ night</span>
                    </div>

                    <div className="ml-acts ml-acts-ico-only">
                      <button
                        type="button"
                        className="ml-icon-btn primary"
                        aria-label={`Edit ${prop.name}`}
                        title="Edit"
                        onClick={() => setEditing(prop)}
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        className="ml-icon-btn"
                        aria-label={`Calendar for ${prop.name}`}
                        title="Calendar"
                        onClick={onOpenCalendar}
                      >
                        <CalendarIcon />
                      </button>
                      <button
                        type="button"
                        className="ml-icon-btn"
                        aria-label={
                          isPub
                            ? `Unlist ${prop.name}`
                            : `Publish ${prop.name}`
                        }
                        title={isPub ? 'Unlist' : 'Publish'}
                        onClick={() => onTogglePublish(prop.id)}
                      >
                        {isPub ? <PauseIcon /> : <PlayIcon />}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="ml-list">
          {visible.map((prop) => {
            const isPub = prop.status === 'published';
            const isNew = Boolean(prop.isNew);
            return (
              <article
                className={isNew ? 'ml-row ml-row-min is-new' : 'ml-row ml-row-min'}
                key={prop.id}
              >
                <button
                  type="button"
                  className="ml-del-corner"
                  aria-label={`Delete ${prop.name}`}
                  title="Delete"
                  onClick={() => setDeleting(prop)}
                >
                  <TrashIcon />
                </button>

                <div className="ml-rthumb-col">
                  <img src={prop.image} alt={prop.name} className="ml-rthumb" />
                  <button
                    type="button"
                    className="ml-eye-below"
                    aria-label={`Preview ${prop.name}`}
                    title="Preview"
                    onClick={() => setPreviewing(prop)}
                  >
                    <EyeIcon />
                  </button>
                </div>

                <div className="ml-rinfo">
                  <div className="ml-trow">
                    <h3>{prop.name}</h3>
                    {isNew && (
                      <span className="ml-new-pill">
                        <i />
                        New listing
                      </span>
                    )}
                    <span
                      className={isPub ? 'ml-rbadge pub' : 'ml-rbadge unpub'}
                    >
                      {isPub ? 'Listed' : 'Unlisted'}
                    </span>
                  </div>
                  <p className="ml-loc">
                    {prop.type} · {prop.location} · {prop.sleeps} guests ·{' '}
                    {prop.bedrooms} bedrooms · {prop.bookings} bookings
                  </p>
                  <p className="ml-rprice">
                    <b>₹{fmtINR(prop.pricePerNight)}</b> / night
                    {prop.rating !== undefined && prop.reviews !== undefined && (
                      <>
                        {' '}
                        · <em>★</em> {prop.rating.toFixed(2)} ({prop.reviews})
                      </>
                    )}
                  </p>
                </div>

                <div className="ml-racts ml-acts-ico-only">
                  <button
                    type="button"
                    className="ml-icon-btn primary"
                    aria-label={`Edit ${prop.name}`}
                    title="Edit"
                    onClick={() => setEditing(prop)}
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    className="ml-icon-btn"
                    aria-label={`Calendar for ${prop.name}`}
                    title="Calendar"
                    onClick={onOpenCalendar}
                  >
                    <CalendarIcon />
                  </button>
                  <button
                    type="button"
                    className="ml-icon-btn"
                    aria-label={
                      isPub ? `Unlist ${prop.name}` : `Publish ${prop.name}`
                    }
                    title={isPub ? 'Unlist' : 'Publish'}
                    onClick={() => onTogglePublish(prop.id)}
                  >
                    {isPub ? <PauseIcon /> : <PlayIcon />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PropertyEditDrawer
        property={editing}
        onClose={() => setEditing(null)}
        onSave={onSaveProperty}
        onOpenFullMap={
          onOpenFullMap
            ? (prop) => {
                setEditing(null);
                onOpenFullMap(prop);
              }
            : undefined
        }
      />

      {/* Delete Listing Confirmation Popup */}
      {deleting && (
        <>
          <div className="scrim so-scrim" onClick={() => setDeleting(null)} />
          <div
            className="so-modal del-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-prop-title"
          >
            <span className="del-ico" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
              </svg>
            </span>
            <h3 id="del-prop-title">Delete &ldquo;{deleting.name}&rdquo;?</h3>
            <p>
              This will permanently remove this listing from My listings and
              delete its saved photos from this browser. This action cannot be
              undone.
            </p>
            <div className="so-acts">
              <button
                type="button"
                className="btn so-danger"
                onClick={() => {
                  onDeleteProperty(deleting.id);
                  setDeleting(null);
                }}
              >
                Delete listing
              </button>
              <button
                type="button"
                className="btn o"
                onClick={() => setDeleting(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}

      {/* Guest Preview Modal */}
      {previewing && (
        <>
          <div className="scrim" onClick={() => setPreviewing(null)} />
          <div
            className="ml-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Guest preview of ${previewing.name}`}
          >
            <div className="ml-mimg">
              <img src={previewing.image} alt={previewing.name} />
              <span className="ml-mtag">Guest preview</span>
              <button
                type="button"
                className="ml-mclose"
                aria-label="Close preview"
                onClick={() => setPreviewing(null)}
              >
                ✕
              </button>
            </div>
            <div className="ml-mbody">
              <div className="ml-trow">
                <h3>{previewing.name}</h3>
                {previewing.rating !== undefined && (
                  <span className="ml-rate">
                    <em>★</em> {previewing.rating.toFixed(2)}{' '}
                    <small>({previewing.reviews})</small>
                  </span>
                )}
              </div>
              <p className="ml-loc">
                {previewing.type} in {previewing.location}
              </p>
              <p className="ml-specs">
                {previewing.sleeps} guests · {previewing.bedrooms} bedrooms ·{' '}
                {previewing.bathrooms} bathrooms
              </p>
              <div className="ml-mfoot">
                <div className="ml-price">
                  <b>₹{fmtINR(previewing.pricePerNight)}</b>
                  <span>/ night · + taxes</span>
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setPreviewing(null)}
                >
                  Close preview
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
