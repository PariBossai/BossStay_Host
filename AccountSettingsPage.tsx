'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  IDENTITY_TYPES,
  NOTIFY_CHANNELS,
  PAYOUT_ACCOUNT_TYPES,
  type HostNotifications,
  type HostPayoutDetails,
  type HostProfile,
  type IdentityType,
  type VerificationEntityType,
} from '@/data/dashboard';

export type AccountTabId = 'personal' | 'notifications' | 'verification' | 'payouts';

interface AccountSettingsPageProps {
  profile: HostProfile;
  initialTab?: AccountTabId;
  onSave: (next: HostProfile, message: string) => void;
  onSignOut: () => void;
}

const TABS: Array<{ id: AccountTabId; label: string }> = [
  { id: 'personal', label: 'Personal info' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'verification', label: 'Verification' },
  { id: 'payouts', label: 'Payouts' },
];

const NOTIF_ITEMS: Array<{ key: keyof HostNotifications; label: string }> = [
  { key: 'bookingRequests', label: 'Booking requests' },
  { key: 'guestMessages', label: 'Guest messages' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'payouts', label: 'Payouts' },
];

const IDENTITY_META: Record<
  IdentityType,
  { numberLabel: string; placeholder: string; maxLength: number }
> = {
  Aadhaar: {
    numberLabel: 'Aadhaar number',
    placeholder: 'XXXX XXXX XXXX',
    maxLength: 14,
  },
  'PAN card': {
    numberLabel: 'PAN number',
    placeholder: 'ABCDE1234F',
    maxLength: 10,
  },
  'Driving license': {
    numberLabel: 'Driving license number',
    placeholder: 'GA01 20200012345',
    maxLength: 20,
  },
  Passport: {
    numberLabel: 'Passport number',
    placeholder: 'A1234567',
    maxLength: 12,
  },
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AccountSettingsPage({
  profile,
  initialTab = 'personal',
  onSave,
  onSignOut,
}: AccountSettingsPageProps) {
  const [tab, setTab] = useState<AccountTabId>(initialTab);
  const [savedTab, setSavedTab] = useState<AccountTabId | null>(null);

  // Tab 1: Personal info
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [residenceAddress, setResidenceAddress] = useState(
    profile.residenceAddress
  );

  // Tab 2: Notifications
  const [notifications, setNotifications] = useState<HostNotifications>(
    profile.notifications
  );
  const [notifyChannel, setNotifyChannel] = useState(profile.notifyChannel);
  const [channelOpen, setChannelOpen] = useState(false);

  // Tab 3: Verification
  const [verificationType, setVerificationType] =
    useState<VerificationEntityType>(profile.verificationType);
  const [identityType, setIdentityType] = useState<IdentityType>(
    profile.identityType
  );
  const [identityNumber, setIdentityNumber] = useState(profile.identityNumber);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [gstin, setGstin] = useState(profile.gstin);
  const [businessCertificate, setBusinessCertificate] = useState(
    profile.businessCertificate
  );
  const [idTypeOpen, setIdTypeOpen] = useState(false);

  // Tab 4: Payouts
  const [payoutDetails, setPayoutDetails] = useState<HostPayoutDetails>(
    profile.payoutDetails
  );
  const [acctTypeOpen, setAcctTypeOpen] = useState(false);

  const channelRef = useRef<HTMLDivElement>(null);
  const idTypeRef = useRef<HTMLDivElement>(null);
  const acctTypeRef = useRef<HTMLDivElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEmail(profile.email);
    setPhone(profile.phone);
    setResidenceAddress(profile.residenceAddress);
    setNotifications(profile.notifications);
    setNotifyChannel(profile.notifyChannel);
    setVerificationType(profile.verificationType);
    setIdentityType(profile.identityType);
    setIdentityNumber(profile.identityNumber);
    setBusinessName(profile.businessName);
    setGstin(profile.gstin);
    setBusinessCertificate(profile.businessCertificate);
    setPayoutDetails(profile.payoutDetails);
  }, [profile]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (channelRef.current && !channelRef.current.contains(e.target as Node)) {
        setChannelOpen(false);
      }
      if (idTypeRef.current && !idTypeRef.current.contains(e.target as Node)) {
        setIdTypeOpen(false);
      }
      if (acctTypeRef.current && !acctTypeRef.current.contains(e.target as Node)) {
        setAcctTypeOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const idMeta = IDENTITY_META[identityType] ?? IDENTITY_META.Aadhaar;
  const isBusiness = verificationType === 'business';

  const verifyChecks = isBusiness
    ? [
        Boolean(identityType),
        identityNumber.trim().length > 0,
        businessName.trim().length > 0,
        gstin.trim().length > 0,
        Boolean(businessCertificate),
      ]
    : [
        Boolean(identityType),
        identityNumber.trim().length > 0,
        businessName.trim().length > 0,
      ];
  const verifyDone = verifyChecks.filter(Boolean).length;
  const verifyComplete = verifyDone === verifyChecks.length;

  function markSaved(which: AccountTabId) {
    setSavedTab(which);
    setTimeout(() => {
      setSavedTab((prev) => (prev === which ? null : prev));
    }, 3000);
  }

  function handleSavePersonal() {
    onSave(
      {
        ...profile,
        email: email.trim() || profile.email,
        phone: phone.trim() || profile.phone,
        residenceAddress: residenceAddress.trim(),
      },
      'Saved (demo)'
    );
    markSaved('personal');
  }

  function handleSaveNotifications() {
    onSave(
      {
        ...profile,
        notifications,
        notifyChannel,
      },
      'Saved (demo)'
    );
    markSaved('notifications');
  }

  function handleSaveVerification() {
    onSave(
      {
        ...profile,
        verificationType,
        identityType,
        identityNumber: identityNumber.trim().toUpperCase(),
        businessName: businessName.trim(),
        gstin: isBusiness ? gstin.trim().toUpperCase() : '',
        businessCertificate: isBusiness ? businessCertificate : null,
      },
      'Saved (demo)'
    );
    markSaved('verification');
  }

  function handleSavePayouts() {
    onSave(
      {
        ...profile,
        payoutDetails: {
          ...payoutDetails,
          accountHolderName: payoutDetails.accountHolderName.trim(),
          upiId: payoutDetails.upiId.trim(),
          bankAccountNumber: payoutDetails.bankAccountNumber.trim(),
          ifscCode: payoutDetails.ifscCode.trim().toUpperCase(),
          bankName: payoutDetails.bankName.trim(),
          branchName: payoutDetails.branchName.trim(),
        },
      },
      'Saved (demo)'
    );
    markSaved('payouts');
  }

  function handleCertChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusinessCertificate({
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
    });
    setSavedTab(null);
    e.target.value = '';
  }

  return (
    <section className="ps-page ac-wrap" aria-label="Account settings">
      <div className="ps-top">
        <div>
          <h1>Account settings</h1>
          <p className="ac-sub">
            Manage your private contact details, alerts, verification, and
            payouts.
          </p>
        </div>

        <button type="button" className="btn o" onClick={onSignOut}>
          Sign out
        </button>
      </div>

      {/* 4 Tabs */}
      <div className="ac-tabs" role="tablist" aria-label="Account settings sections">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'ac-tab on' : 'ac-tab'}
              onClick={() => {
                setTab(t.id);
                setSavedTab(null);
              }}
            >
              {t.label}
              {t.id === 'verification' && !verifyComplete && (
                <span className="ac-tab-dot" aria-label="Action needed" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Personal info */}
      {tab === 'personal' && (
        <div className="ps-card ac-panel" role="tabpanel" aria-label="Personal info">
          <div>
            <h2>Personal info</h2>
            <p className="ac-pdesc">
              Private contact details used for booking updates and support.
            </p>
          </div>

          <div className="ps-vgrid">
            <div className="ps-field">
              <label htmlFor="ac-email">Email</label>
              <input
                id="ac-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field">
              <label htmlFor="ac-phone">Phone</label>
              <input
                id="ac-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field ps-col-full">
              <label htmlFor="ac-address">Residence address</label>
              <textarea
                id="ac-address"
                value={residenceAddress}
                placeholder="House/flat no., street, area, city, state, PIN code"
                onChange={(e) => {
                  setResidenceAddress(e.target.value);
                  setSavedTab(null);
                }}
              />
            </div>
          </div>

          <div className="ac-foot">
            <button
              type="button"
              className="ps-save"
              onClick={handleSavePersonal}
            >
              Save
            </button>
            {savedTab === 'personal' && (
              <span className="ac-saved-msg" role="status">
                Saved (demo)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Notifications */}
      {tab === 'notifications' && (
        <div className="ps-card ac-panel" role="tabpanel" aria-label="Notifications">
          <div>
            <h2>Notifications</h2>
            <p className="ac-pdesc">
              Choose which updates you receive and how we send them.
            </p>
          </div>

          <div className="ps-notifs">
            {NOTIF_ITEMS.map((item) => {
              const checked = notifications[item.key];
              return (
                <div className="ps-nrow" key={item.key}>
                  <span>{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.label}
                    className={checked ? 'ps-toggle on' : 'ps-toggle'}
                    onClick={() => {
                      setNotifications((prev) => ({
                        ...prev,
                        [item.key]: !prev[item.key],
                      }));
                      setSavedTab(null);
                    }}
                  >
                    <i />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="ps-field" style={{ maxWidth: '360px' }}>
            <span className="ps-label">How to send them</span>
            <div className="ps-dd" ref={channelRef}>
              <button
                type="button"
                id="ac-channel"
                className="ps-select"
                aria-haspopup="listbox"
                aria-expanded={channelOpen}
                onClick={() => setChannelOpen((prev) => !prev)}
              >
                <span>{notifyChannel}</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5A6472"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {channelOpen && (
                <ul className="ps-menu" role="listbox" aria-label="How to send them">
                  {NOTIFY_CHANNELS.map((ch) => (
                    <li
                      key={ch}
                      role="option"
                      aria-selected={notifyChannel === ch}
                    >
                      <button
                        type="button"
                        className={notifyChannel === ch ? 'on' : undefined}
                        onClick={() => {
                          setNotifyChannel(ch);
                          setChannelOpen(false);
                          setSavedTab(null);
                        }}
                      >
                        {ch}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="ac-foot">
            <button
              type="button"
              className="ps-save"
              onClick={handleSaveNotifications}
            >
              Save
            </button>
            {savedTab === 'notifications' && (
              <span className="ac-saved-msg" role="status">
                Saved (demo)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Verification */}
      {tab === 'verification' && (
        <div
          className={
            verifyComplete
              ? 'ps-card ac-panel ps-verify-ok'
              : 'ps-card ac-panel ps-verify-req'
          }
          role="tabpanel"
          aria-label="Verification"
        >
          <div className="ps-vhead">
            <div>
              <div className="ps-vtitle-row">
                <h2>Verification</h2>
                <span className={verifyComplete ? 'ps-vbadge ok' : 'ps-vbadge req'}>
                  <i />
                  {verifyComplete ? 'Verification complete' : 'Required to list'}
                </span>
              </div>
              <p className="ac-pdesc">
                Complete this mandatory step to list and publish housing on
                BossStays.
              </p>
            </div>
            <span className="ps-vprog">
              {verifyDone} of {verifyChecks.length} done
            </span>
          </div>

          {/* Individual or business selector FIRST */}
          <div className="ps-field">
            <span className="ps-label">
              Individual or business? <em className="ps-req" aria-hidden="true">*</em>
            </span>
            <div className="ac-vtypes" role="radiogroup" aria-label="Individual or business">
              <button
                type="button"
                role="radio"
                aria-checked={verificationType === 'individual'}
                className={
                  verificationType === 'individual' ? 'ac-vtype on' : 'ac-vtype'
                }
                onClick={() => {
                  setVerificationType('individual');
                  setSavedTab(null);
                }}
              >
                <b>Individual</b>
                <small>Hosting personally in your own name</small>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={verificationType === 'business'}
                className={
                  verificationType === 'business' ? 'ac-vtype on' : 'ac-vtype'
                }
                onClick={() => {
                  setVerificationType('business');
                  setSavedTab(null);
                }}
              >
                <b>Business</b>
                <small>Registered company, LLP, or hospitality firm</small>
              </button>
            </div>
          </div>

          <div className="ps-vgrid">
            <div className="ps-field">
              <span className="ps-label">
                Identity type <em className="ps-req" aria-hidden="true">*</em>
              </span>
              <div className="ps-dd" ref={idTypeRef}>
                <button
                  type="button"
                  id="ac-id-type"
                  className="ps-select"
                  aria-haspopup="listbox"
                  aria-expanded={idTypeOpen}
                  onClick={() => setIdTypeOpen((prev) => !prev)}
                >
                  <span>{identityType}</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5A6472"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {idTypeOpen && (
                  <ul className="ps-menu" role="listbox" aria-label="Identity type">
                    {IDENTITY_TYPES.map((type) => (
                      <li
                        key={type}
                        role="option"
                        aria-selected={identityType === type}
                      >
                        <button
                          type="button"
                          className={identityType === type ? 'on' : undefined}
                          onClick={() => {
                            if (identityType !== type) setIdentityNumber('');
                            setIdentityType(type);
                            setIdTypeOpen(false);
                            setSavedTab(null);
                          }}
                        >
                          {type}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="ps-field">
              <label htmlFor="ac-id-number">
                {idMeta.numberLabel} <em className="ps-req" aria-hidden="true">*</em>
              </label>
              <input
                id="ac-id-number"
                type="text"
                maxLength={idMeta.maxLength}
                value={identityNumber}
                placeholder={idMeta.placeholder}
                onChange={(e) => {
                  setIdentityNumber(e.target.value.toUpperCase());
                  setSavedTab(null);
                }}
              />
            </div>

            <div className={isBusiness ? 'ps-field' : 'ps-field ps-col-full'}>
              <label htmlFor="ac-biz-name">
                Business name <em className="ps-req" aria-hidden="true">*</em>
              </label>
              <input
                id="ac-biz-name"
                type="text"
                value={businessName}
                placeholder="e.g. Fernandes Hospitality LLP"
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  setSavedTab(null);
                }}
              />
            </div>

            {isBusiness && (
              <>
                <div className="ps-field">
                  <label htmlFor="ac-gstin">
                    GSTIN <em className="ps-req" aria-hidden="true">*</em>
                  </label>
                  <input
                    id="ac-gstin"
                    type="text"
                    maxLength={15}
                    value={gstin}
                    placeholder="e.g. 30ABCDE1234F1Z5"
                    onChange={(e) => {
                      setGstin(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                      );
                      setSavedTab(null);
                    }}
                  />
                  <span className="ps-hint">
                    15-character GST Identification Number.
                  </span>
                </div>

                <div className="ps-field ps-col-full">
                  <span className="ps-label">
                    Business government certificate{' '}
                    <em className="ps-req" aria-hidden="true">*</em>
                  </span>
                  <input
                    ref={certInputRef}
                    id="ac-cert"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    hidden
                    onChange={handleCertChange}
                  />

                  {businessCertificate ? (
                    <div className="ps-file-pill">
                      <div className="ps-file-info">
                        <span className="ps-file-ico" aria-hidden="true">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.9}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <path d="M14 2v6h6" />
                            <path d="M9 15l2 2 4-4" />
                          </svg>
                        </span>
                        <div>
                          <b>{businessCertificate.name}</b>
                          <small>
                            {formatFileSize(businessCertificate.size)} · Kept in
                            memory only
                          </small>
                        </div>
                      </div>
                      <div className="ps-file-acts">
                        <button
                          type="button"
                          className="ps-file-btn"
                          onClick={() => certInputRef.current?.click()}
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          className="ps-file-btn danger"
                          onClick={() => {
                            setBusinessCertificate(null);
                            setSavedTab(null);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="ps-upload"
                      onClick={() => certInputRef.current?.click()}
                    >
                      <span className="ps-upload-ico" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.9}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <path d="M17 8l-5-5-5 5" />
                          <path d="M12 3v12" />
                        </svg>
                      </span>
                      <span>
                        <b>Upload government certificate</b>
                        <small>
                          PDF, JPG, or PNG (Shop &amp; Establishment,
                          Incorporation, or Trade License)
                        </small>
                      </span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <p className="ps-hint">
            Identity numbers and certificates stay in memory only and are never
            saved to browser storage.
          </p>

          <div className="ac-foot">
            <button
              type="button"
              className="ps-save"
              onClick={handleSaveVerification}
            >
              Save
            </button>
            {savedTab === 'verification' && (
              <span className="ac-saved-msg" role="status">
                Saved (demo)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Payouts (single form only) */}
      {tab === 'payouts' && (
        <div className="ps-card ac-panel" role="tabpanel" aria-label="Payouts">
          <div className="ps-vhead">
            <div>
              <h2>Payouts</h2>
              <p className="ac-pdesc">
                Saved account: <strong>{profile.payoutAccount}</strong> · Bank
                details stay in memory only and are never saved to browser
                storage.
              </p>
            </div>
            <span className="ps-vprog">{profile.payoutAccount}</span>
          </div>

          <div className="ps-vgrid">
            <div className="ps-field">
              <label htmlFor="ac-acct-holder">Account holder</label>
              <input
                id="ac-acct-holder"
                type="text"
                value={payoutDetails.accountHolderName}
                placeholder="e.g. Maria Fernandes"
                onChange={(e) => {
                  setPayoutDetails((prev) => ({
                    ...prev,
                    accountHolderName: e.target.value,
                  }));
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field">
              <span className="ps-label">Account type</span>
              <div className="ps-dd" ref={acctTypeRef}>
                <button
                  type="button"
                  id="ac-acct-type"
                  className="ps-select"
                  aria-haspopup="listbox"
                  aria-expanded={acctTypeOpen}
                  onClick={() => setAcctTypeOpen((prev) => !prev)}
                >
                  <span>{payoutDetails.accountType}</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5A6472"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {acctTypeOpen && (
                  <ul className="ps-menu" role="listbox" aria-label="Account type">
                    {PAYOUT_ACCOUNT_TYPES.map((type) => (
                      <li
                        key={type}
                        role="option"
                        aria-selected={payoutDetails.accountType === type}
                      >
                        <button
                          type="button"
                          className={
                            payoutDetails.accountType === type ? 'on' : undefined
                          }
                          onClick={() => {
                            setPayoutDetails((prev) => ({
                              ...prev,
                              accountType: type,
                            }));
                            setAcctTypeOpen(false);
                            setSavedTab(null);
                          }}
                        >
                          {type}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="ps-field">
              <label htmlFor="ac-bank-name">Bank</label>
              <input
                id="ac-bank-name"
                type="text"
                value={payoutDetails.bankName}
                placeholder="e.g. HDFC Bank"
                onChange={(e) => {
                  setPayoutDetails((prev) => ({
                    ...prev,
                    bankName: e.target.value,
                  }));
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field">
              <label htmlFor="ac-branch-name">Branch</label>
              <input
                id="ac-branch-name"
                type="text"
                value={payoutDetails.branchName}
                placeholder="e.g. Mapusa, North Goa"
                onChange={(e) => {
                  setPayoutDetails((prev) => ({
                    ...prev,
                    branchName: e.target.value,
                  }));
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field">
              <label htmlFor="ac-bank-acct">Account number</label>
              <input
                id="ac-bank-acct"
                type="text"
                inputMode="numeric"
                maxLength={20}
                value={payoutDetails.bankAccountNumber}
                placeholder="Enter account number"
                onChange={(e) => {
                  setPayoutDetails((prev) => ({
                    ...prev,
                    bankAccountNumber: e.target.value.replace(/\D/g, ''),
                  }));
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field">
              <label htmlFor="ac-ifsc">IFSC</label>
              <input
                id="ac-ifsc"
                type="text"
                maxLength={11}
                value={payoutDetails.ifscCode}
                placeholder="e.g. HDFC0001234"
                onChange={(e) => {
                  setPayoutDetails((prev) => ({
                    ...prev,
                    ifscCode: e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, ''),
                  }));
                  setSavedTab(null);
                }}
              />
            </div>

            <div className="ps-field ps-col-full">
              <label htmlFor="ac-upi">UPI ID (optional)</label>
              <input
                id="ac-upi"
                type="text"
                value={payoutDetails.upiId}
                placeholder="e.g. maria@okhdfcbank"
                onChange={(e) => {
                  setPayoutDetails((prev) => ({
                    ...prev,
                    upiId: e.target.value,
                  }));
                  setSavedTab(null);
                }}
              />
            </div>
          </div>

          <div className="ac-foot">
            <button
              type="button"
              className="ps-save"
              onClick={handleSavePayouts}
            >
              Save
            </button>
            {savedTab === 'payouts' && (
              <span className="ac-saved-msg" role="status">
                Saved (demo)
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
