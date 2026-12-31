'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';

type AuthStep = 'entry' | 'otp' | 'details';

export interface NewHostDetails {
  fullName: string;
  email: string;
  phone: string;
  city: string;
}

interface AuthEntryPageProps {
  onExistingVerified: () => void;
  onNewHostReady: (details: NewHostDetails) => void;
  onShowToast: (msg: string) => void;
}

const DEMO_OTP = '123456';
const EXISTING_PHONE_10 = '9000000000';
const EXISTING_EMAIL = 'abc@gmail.com';

function isEmailInput(raw: string) {
  return raw.includes('@');
}

function checkIsExistingHost(raw: string) {
  const trimmed = raw.trim();
  if (isEmailInput(trimmed)) {
    return trimmed.toLowerCase() === EXISTING_EMAIL;
  }
  const digits = trimmed.replace(/\D/g, '');
  const last10 = digits.length > 10 ? digits.slice(-10) : digits;
  return last10 === EXISTING_PHONE_10;
}

function validateIdentifier(raw: string): { ok: boolean; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter your phone number or email.' };
  }
  if (isEmailInput(trimmed)) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(trimmed)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    return { ok: true };
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10) {
    return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
  }
  return { ok: true };
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="#0A2540"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

function BackArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M12 18h.01" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

export default function AuthEntryPage({
  onExistingVerified,
  onNewHostReady,
  onShowToast,
}: AuthEntryPageProps) {
  const [step, setStep] = useState<AuthStep>('entry');
  const [identifier, setIdentifier] = useState('');
  const [inputError, setInputError] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  // New-host profile details (collected after OTP for non-existing accounts)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [detailsError, setDetailsError] = useState('');

  const trimmedDestination = identifier.trim();
  const isEmail = isEmailInput(trimmedDestination);

  function handleContinue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const check = validateIdentifier(identifier);
    if (!check.ok) {
      setInputError(check.error ?? 'Please enter a valid phone number or email.');
      return;
    }
    setInputError('');
    setOtp('');
    setOtpError('');
    setStep('otp');
    onShowToast(`Demo code ${DEMO_OTP} sent to ${trimmedDestination}.`);
  }

  function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (otp.trim() !== DEMO_OTP) {
      setOtpError('Invalid code. 123456 is the demo OTP for all.');
      return;
    }
    setOtpError('');

    if (checkIsExistingHost(trimmedDestination)) {
      onExistingVerified();
      return;
    }

    // New host: prefill whichever contact method they just verified
    if (isEmail) {
      setEmail(trimmedDestination);
      setPhone('');
    } else {
      setPhone(trimmedDestination);
      setEmail('');
    }
    setFullName('');
    setCity('');
    setDetailsError('');
    setStep('details');
  }

  function handleDetailsSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanCity = city.trim();

    if (!cleanName) {
      setDetailsError('Please enter your full name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setDetailsError('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      setDetailsError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!cleanCity) {
      setDetailsError('Please enter your city.');
      return;
    }

    setDetailsError('');
    onNewHostReady({
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      city: cleanCity,
    });
  }

  function handleResend() {
    setOtp('');
    setOtpError('');
    onShowToast(`A new code (${DEMO_OTP}) has been sent to ${trimmedDestination}.`);
  }

  function handleResetToEntry() {
    setOtp('');
    setOtpError('');
    setDetailsError('');
    setStep('entry');
  }

  return (
    <div className="ae">
      {/* Calm symmetrical BossStays villa backdrop */}
      <img
        className="ae-bg"
        src="/images/auth-backdrop.jpg"
        alt="Calm symmetrical BossStays coastal villa and infinity pool"
      />
      <div className="ae-shade" aria-hidden="true" />

      {/* Minimal top header */}
      <header className="ae-top">
        <span className="ae-brand">
          BossStays<small>FOR HOSTS</small>
        </span>

        <div className="ae-top-acts">
          <button
            type="button"
            className="ae-top-link"
            onClick={() =>
              onShowToast(
                'Demo mode: use 9000000000 or abc@gmail.com for an existing host.'
              )
            }
          >
            Need help?
          </button>
        </div>
      </header>

      {/* Centered simple card */}
      <main className="ae-main">
        <section
          className={step === 'details' ? 'ae-card ae-card-details' : 'ae-card'}
          aria-label={
            step === 'entry'
              ? 'Log in or sign up'
              : step === 'otp'
                ? 'Verify code'
                : 'Your host details'
          }
        >
          {step === 'entry' && (
            <>
              <div className="ae-mark" aria-hidden="true">
                B
              </div>
              <h1>Log in or sign up</h1>

              <form onSubmit={handleContinue} className="ae-form" noValidate>
                <div className="ae-input-wrap">
                  <input
                    id="ae-identifier"
                    type="text"
                    autoComplete="username"
                    autoFocus
                    value={identifier}
                    placeholder="Phone number or email"
                    aria-label="Phone number or email"
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (inputError) setInputError('');
                    }}
                  />
                </div>
                {inputError && <p className="ae-err">{inputError}</p>}

                <button type="submit" className="ae-primary">
                  Continue
                </button>
              </form>

              <div className="ae-or" aria-hidden="true">
                <i />
                <span>or</span>
                <i />
              </div>

              <div className="ae-socials">
                <button
                  type="button"
                  className="ae-soc"
                  aria-label="Continue with Google"
                  title="Continue with Google"
                  onClick={() =>
                    onShowToast(
                      'Google sign-in is demo only — use phone or email above.'
                    )
                  }
                >
                  <GoogleIcon />
                </button>
                <button
                  type="button"
                  className="ae-soc"
                  aria-label="Continue with Apple"
                  title="Continue with Apple"
                  onClick={() =>
                    onShowToast(
                      'Apple sign-in is demo only — use phone or email above.'
                    )
                  }
                >
                  <AppleIcon />
                </button>
              </div>

              <div className="ae-try" role="note">
                <b>Try it:</b> Use <code>9000000000</code> or{' '}
                <code>abc@gmail.com</code> for an existing host, or any other
                10-digit number or email for a new host.
              </div>
            </>
          )}

          {step === 'otp' && (
            <div className="ae-otp-view">
              <button
                type="button"
                className="ae-back-ico"
                aria-label="Back to log in"
                onClick={handleResetToEntry}
              >
                <BackArrowIcon />
              </button>

              <h1>Confirm it&apos;s you</h1>
              <p className="ae-sent-label">OTP sent to</p>
              <p className="ae-dest">
                {isEmail ? <MailIcon /> : <PhoneIcon />}
                <span>{trimmedDestination}</span>
              </p>

              <form onSubmit={handleVerify} className="ae-form" noValidate>
                <div className="ae-otp-box">
                  <input
                    id="ae-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={6}
                    value={otp}
                    aria-label="6-digit verification code"
                    placeholder="-  -  -  -  -  -"
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setOtp(digits);
                      if (otpError) setOtpError('');
                    }}
                  />
                </div>
                {otpError && <p className="ae-err">{otpError}</p>}

                <button type="submit" className="ae-primary">
                  Verify and continue
                </button>
              </form>

              <p className="ae-resend">
                Didn&apos;t get it?{' '}
                <button type="button" onClick={handleResend}>
                  Send a new code
                </button>
              </p>

              <p className="ae-demo-hint">
                123456 is the demo OTP for all.
              </p>

              <button
                type="button"
                className="ae-alt"
                onClick={handleResetToEntry}
              >
                Try another way
              </button>
            </div>
          )}

          {step === 'details' && (
            <div className="ae-otp-view">
              <button
                type="button"
                className="ae-back-ico"
                aria-label="Back to log in"
                onClick={handleResetToEntry}
              >
                <BackArrowIcon />
              </button>

              <span className="ae-new-tag">NEW HOST</span>
              <h1>Tell us about you</h1>
              <p className="ae-sent-label">
                Just a few details before we set up your listing.
              </p>

              <form onSubmit={handleDetailsSubmit} className="ae-form ae-dform" noValidate>
                <div className="ae-dfield">
                  <label htmlFor="ae-name">Full name</label>
                  <input
                    id="ae-name"
                    type="text"
                    autoFocus
                    value={fullName}
                    placeholder="Enter your full name"
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (detailsError) setDetailsError('');
                    }}
                  />
                </div>

                <div className="ae-dfield">
                  <label htmlFor="ae-email">
                    Email
                    {isEmail && <em className="ae-vbadge">Verified</em>}
                  </label>
                  <input
                    id="ae-email"
                    type="email"
                    value={email}
                    readOnly={isEmail}
                    className={isEmail ? 'ae-ro' : undefined}
                    placeholder="Enter your email address"
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (detailsError) setDetailsError('');
                    }}
                  />
                </div>

                <div className="ae-dfield">
                  <label htmlFor="ae-phone">
                    Phone number
                    {!isEmail && <em className="ae-vbadge">Verified</em>}
                  </label>
                  <input
                    id="ae-phone"
                    type="tel"
                    value={phone}
                    readOnly={!isEmail}
                    className={!isEmail ? 'ae-ro' : undefined}
                    placeholder="Enter your 10-digit mobile number"
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (detailsError) setDetailsError('');
                    }}
                  />
                </div>

                <div className="ae-dfield">
                  <label htmlFor="ae-city">City</label>
                  <input
                    id="ae-city"
                    type="text"
                    value={city}
                    placeholder="e.g. Goa, Mumbai, Jaipur"
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (detailsError) setDetailsError('');
                    }}
                  />
                </div>

                {detailsError && <p className="ae-err">{detailsError}</p>}

                <button type="submit" className="ae-primary">
                  Continue
                </button>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
