'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

interface ChatMessage {
  id: number;
  from: 'bot' | 'me';
  text: string;
}

const SUGGESTIONS = [
  'Who arrives next?',
  'When is my next payout?',
  'What should I charge in January?',
];

function getBossReply(text: string): string {
  const q = text.toLowerCase();
  if (q.includes('payout') || q.includes('paid') || q.includes('money')) {
    return 'Your next payout is ₹2,21,160 on Sun 27 Dec, the day after Rajiv checks in, to HDFC ending 2291.';
  }
  if (q.includes('next') || q.includes('arriv') || q.includes('who')) {
    return 'Rajiv Menon and 5 guests arrive Sat 26 Dec at 2 pm. They land at 11 am and asked about early check-in. Ananya checks out the day before, so 11 am works if cleaning is done on the 25th.';
  }
  if (q.includes('january') || q.includes('price') || q.includes('charge')) {
    return 'January is 26% booked. ₹24,000 a night for 10–13 and 18–21 Jan should fill those gaps and still keeps you above similar homes.';
  }
  return 'I can help with bookings, pricing, payouts or guest messages. For anything else, BossStays host support is available 24/7.';
}

interface AskBossProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export default function AskBoss({ open, onToggle, onClose }: AskBossProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      from: 'bot',
      text: 'Hi Maria. Ask me about bookings, pricing or payouts.',
    },
  ]);
  const [input, setInput] = useState('');
  const msgsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (msgsRef.current) {
      msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    }
  }, [messages, open]);

  function sendMessage(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: nextIdRef.current++,
      from: 'me',
      text: trimmed,
    };
    const botMsg: ChatMessage = {
      id: nextIdRef.current++,
      from: 'bot',
      text: getBossReply(trimmed),
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendMessage(input);
    setInput('');
  }

  return (
    <>
      <button
        type="button"
        className="bossfab"
        aria-label="Ask Boss"
        onClick={onToggle}
      >
        <span className="m">B</span>Ask Boss
      </button>

      {open && (
        <div className="bossp" role="dialog" aria-label="Ask Boss">
          <div className="bh">
            <span className="m">B</span>
            <b>
              Ask Boss
              <small>Your hosting helper</small>
            </b>
            <button type="button" aria-label="Close" onClick={onClose}>
              ✕
            </button>
          </div>

          <div className="bmsgs" ref={msgsRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={msg.from === 'me' ? 'bm me' : 'bm'}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="bsug">
            {SUGGESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form className="bform" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your hosting..."
              aria-label="Ask about your hosting"
            />
            <button type="submit" aria-label="Send">
              →
            </button>
          </form>
        </div>
      )}
    </>
  );
}
