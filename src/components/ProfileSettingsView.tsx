'use client';

import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ALL_LANGUAGES, type HostProfile } from '@/data/dashboard';
import { PencilIcon } from './Icons';

interface ProfileSettingsViewProps {
  profile: HostProfile;
  avatarUrl?: string | null;
  isVerified: boolean;
  onUploadAvatar: (file: File) => void;
  onRemoveAvatar: () => void;
  onSave: (next: HostProfile, message: string) => void;
}

export default function ProfileSettingsView({
  profile,
  avatarUrl = null,
  isVerified,
  onUploadAvatar,
  onRemoveAvatar,
  onSave,
}: ProfileSettingsViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [bio, setBio] = useState(profile.bio);
  const [languages, setLanguages] = useState<string[]>(profile.languages);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFullName(profile.fullName);
    setBio(profile.bio);
    setLanguages(profile.languages);
  }, [profile.fullName, profile.bio, profile.languages]);

  const initial = (fullName.trim().charAt(0) || 'M').toUpperCase();

  function toggleLanguage(lang: string) {
    setSavedNotice(false);
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  }

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadAvatar(file);
    e.target.value = '';
  }

  function handleSave() {
    onSave(
      {
        ...profile,
        fullName: fullName.trim() || profile.fullName,
        bio,
        languages,
      },
      'Saved (demo)'
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  }

  return (
    <section className="ps-page ac-wrap" aria-label="Host profile">
      <div className="ps-top">
        <div>
          <h1>Profile</h1>
          <p className="ac-sub">
            Shown to guests on your listings. No private contact, ID, or payout
            details appear here.
          </p>
        </div>
      </div>

      <div className="ps-card ps-public-card">
        <div className="ps-head ps-pub-head">
          <div className="ps-ava-wrap ps-ava-lg">
            <input
              id="ps-avatar-input"
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarChange}
            />
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName || 'Host profile photo'}
                className="ps-ava-img"
              />
            ) : (
              <span className="ps-ava" aria-hidden="true">
                {initial}
              </span>
            )}
            <label
              htmlFor="ps-avatar-input"
              className="ps-ava-edit"
              role="button"
              tabIndex={0}
              aria-label="Change profile photo"
              title="Change profile photo"
            >
              <PencilIcon />
            </label>
          </div>

          <div className="ps-pub-meta">
            <div className="ps-pub-title">
              <b>{fullName || 'Host'}</b>
              <span
                className={isVerified ? 'ps-vbadge ok' : 'ps-vbadge req'}
              >
                <i />
                {isVerified ? 'Verified' : 'Not verified'}
              </span>
            </div>
            <small>Hosting since {profile.hostingSince}</small>
            {avatarUrl && (
              <button
                type="button"
                className="ps-ava-remove"
                onClick={onRemoveAvatar}
              >
                Remove photo
              </button>
            )}
          </div>
        </div>

        <div className="ps-field">
          <label htmlFor="ps-name">Full name</label>
          <input
            id="ps-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setSavedNotice(false);
              setFullName(e.target.value);
            }}
          />
        </div>

        <div className="ps-field">
          <label htmlFor="ps-bio">About you</label>
          <textarea
            id="ps-bio"
            value={bio}
            onChange={(e) => {
              setSavedNotice(false);
              setBio(e.target.value);
            }}
          />
        </div>

        <div className="ps-field">
          <span className="ps-label">Languages</span>
          <div className="ps-langs" role="group" aria-label="Languages">
            {ALL_LANGUAGES.map((lang) => {
              const on = languages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={on}
                  className={on ? 'ps-lang on' : 'ps-lang'}
                  onClick={() => toggleLanguage(lang)}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ac-foot">
          <button type="button" className="ps-save" onClick={handleSave}>
            Save
          </button>
          {savedNotice && (
            <span className="ac-saved-msg" role="status">
              Saved (demo)
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
