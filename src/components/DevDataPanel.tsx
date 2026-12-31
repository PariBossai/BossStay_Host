'use client';

import { useState } from 'react';
import { HOST_STORAGE_KEY, useHostStore } from '@/lib/hostStore';

interface DevDataPanelProps {
  onCleared: () => void;
}

export default function DevDataPanel({ onCleared }: DevDataPanelProps) {
  const { hydrated, storageWarning, idbPhotoCount, getLiveJson, clearAllData } =
    useHostStore();
  const [open, setOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // Strictly developer-only — renders nothing in production builds
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const json = getLiveJson();
  const byteSize = typeof TextEncoder !== 'undefined'
    ? new TextEncoder().encode(json).length
    : json.length;

  function handleDownload() {
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bossstays_host_data.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // ignore download errors
    }
  }

  async function handleConfirmClear() {
    await clearAllData();
    setConfirmClear(false);
    onCleared();
  }

  return (
    <div className="devp-root">
      {open && (
        <aside className="devp-panel" aria-label="Developer JSON inspector">
          <div className="devp-head">
            <div>
              <b>Live Host Data (dev only)</b>
              <small>
                Key: <code>{HOST_STORAGE_KEY}</code> · {(byteSize / 1024).toFixed(1)} KB ·{' '}
                {idbPhotoCount} IDB {idbPhotoCount === 1 ? 'photo' : 'photos'}
                {!hydrated ? ' · Loading...' : ''}
              </small>
            </div>
            <button
              type="button"
              className="devp-close"
              aria-label="Close developer panel"
              onClick={() => {
                setOpen(false);
                setConfirmClear(false);
              }}
            >
              ✕
            </button>
          </div>

          {storageWarning && (
            <div className="devp-warn" role="alert">
              {storageWarning}
            </div>
          )}

          <pre className="devp-pre">{json}</pre>

          <div className="devp-foot">
            {confirmClear ? (
              <div className="devp-confirm">
                <span>Delete saved JSON, drafts &amp; IDB photos?</span>
                <button
                  type="button"
                  className="devp-btn danger"
                  onClick={() => void handleConfirmClear()}
                >
                  Yes, clear all
                </button>
                <button
                  type="button"
                  className="devp-btn"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  className="devp-btn primary"
                  onClick={handleDownload}
                >
                  Download JSON
                </button>
                <button
                  type="button"
                  className="devp-btn danger"
                  onClick={() => setConfirmClear(true)}
                >
                  Clear data
                </button>
              </>
            )}
          </div>
        </aside>
      )}

      <button
        type="button"
        className={open ? 'devp-fab on' : 'devp-fab'}
        onClick={() => {
          setOpen((prev) => !prev);
          setConfirmClear(false);
        }}
      >
        <span aria-hidden="true">{'{ }'}</span>
        <span>Dev JSON</span>
      </button>
    </div>
  );
}
