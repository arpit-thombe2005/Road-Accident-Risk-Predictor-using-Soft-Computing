import React, { useState, useRef, useCallback, useEffect } from 'react';

/* ------------------------------------------------------------------ */
/*  Field config – spoken aliases → internal key + range               */
/* ------------------------------------------------------------------ */
const FIELDS = [
  {
    key: 'speed',
    min: 0, max: 120,
    aliases: ['speed', 'velocity'],
  },
  {
    key: 'weather',
    min: 0, max: 10,
    aliases: ['weather condition', 'weather'],
  },
  {
    key: 'road',
    min: 0, max: 10,
    aliases: ['road condition', 'road quality', 'road'],
  },
  {
    key: 'traffic',
    min: 0, max: 100,
    aliases: ['traffic density', 'traffic'],
  },
  {
    key: 'alertness',
    min: 0, max: 10,
    aliases: ['driver alertness', 'driver alert', 'alertness', 'alert'],
  },
];

/* ------------------------------------------------------------------ */
/*  Parse transcript → array of { key, value } (all detected pairs)   */
/* ------------------------------------------------------------------ */
function parseAllFields(raw) {
  const text = raw.toLowerCase().trim();
  const results = [];

  // Build a list of (position, fieldConfig) sorted by position in text
  const hits = [];

  for (const field of FIELDS) {
    // Try each alias (longest first so "road condition" beats "road")
    const sortedAliases = [...field.aliases].sort((a, b) => b.length - a.length);
    for (const alias of sortedAliases) {
      let searchFrom = 0;
      while (true) {
        const idx = text.indexOf(alias, searchFrom);
        if (idx === -1) break;
        // Make sure it is not already covered by a longer alias hit
        const alreadyCovered = hits.some(
          h => h.key === field.key && Math.abs(h.pos - idx) < alias.length
        );
        if (!alreadyCovered) {
          hits.push({ pos: idx, aliasLen: alias.length, ...field });
        }
        searchFrom = idx + alias.length;
      }
    }
  }

  // Sort by position in transcript
  hits.sort((a, b) => a.pos - b.pos);

  // For each hit, find the number that sits between this hit's end and
  // the start of the next hit (or end of string)
  for (let i = 0; i < hits.length; i++) {
    const hit = hits[i];
    const segStart = hit.pos + hit.aliasLen;
    const segEnd   = i + 1 < hits.length ? hits[i + 1].pos : text.length;
    const segment  = text.slice(segStart, segEnd);

    const numMatch = segment.match(/[-+]?\d+(\.\d+)?/);
    if (numMatch) {
      const val = Math.max(hit.min, Math.min(hit.max, parseFloat(numMatch[0])));
      // Avoid duplicate keys – last one wins
      const existing = results.findIndex(r => r.key === hit.key);
      if (existing !== -1) results.splice(existing, 1);
      results.push({ key: hit.key, value: val });
    }
  }

  return results;
}

/* ------------------------------------------------------------------ */
/*  Status config                                                       */
/* ------------------------------------------------------------------ */
const STATUS = {
  idle:       { color: '#475569', label: '🎙️ Voice Input',  dot: '#475569' },
  listening:  { color: '#38bdf8', label: '🔴 Listening…',   dot: '#ef4444' },
  processing: { color: '#a78bfa', label: '⚡ Processing…',  dot: '#a78bfa' },
  success:    { color: '#22c55e', label: '✅ Updated!',      dot: '#22c55e' },
  error:      { color: '#ef4444', label: '❌ Not recognised',dot: '#ef4444' },
  unsupported:{ color: '#f97316', label: '⚠️ Not supported', dot: '#f97316' },
};

/* ================================================================== */
export default function VoiceInput({ onChange }) {
  const [status,   setStatus]   = useState('idle');
  const [lastMsg,  setLastMsg]  = useState('');
  const [updates,  setUpdates]  = useState([]); // [{key,value}] from last parse
  const [isOpen,   setIsOpen]   = useState(false);
  const recogRef = useRef(null);
  const timerRef = useRef(null);

  const isSupportedBrowser =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  /* cleanup */
  useEffect(() => () => {
    clearTimeout(timerRef.current);
    recogRef.current?.abort();
  }, []);

  /* ---------- start ---------- */
  const startListening = useCallback(() => {
    if (!isSupportedBrowser) { setStatus('unsupported'); return; }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.lang            = 'en-US';
    recognition.interimResults  = false;
    recognition.maxAlternatives = 3;
    recogRef.current = recognition;

    setStatus('listening');
    setLastMsg('');
    setUpdates([]);

    recognition.onresult = (e) => {
      setStatus('processing');

      // Try all alternatives; accumulate the most finds
      let bestPairs = [];
      let bestTranscript = '';

      for (let i = 0; i < e.results[0].length; i++) {
        const transcript = e.results[0][i].transcript;
        const pairs = parseAllFields(transcript);
        if (pairs.length > bestPairs.length) {
          bestPairs = pairs;
          bestTranscript = transcript;
        }
      }

      if (bestPairs.length > 0) {
        bestPairs.forEach(({ key, value }) => onChange(key, value));
        setUpdates(bestPairs);
        setLastMsg(`"${bestTranscript}"`);
        setStatus('success');
      } else {
        setLastMsg(`"${e.results[0][0].transcript}" — nothing recognised`);
        setStatus('error');
      }

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setStatus('idle'), 4000);
    };

    recognition.onerror = (e) => {
      if (e.error === 'aborted') return;
      setLastMsg(`Error: ${e.error}`);
      setStatus('error');
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setStatus('idle'), 3000);
    };

    recognition.start();
  }, [isSupportedBrowser, onChange]);

  /* ---------- stop ---------- */
  const stopListening = useCallback(() => {
    recogRef.current?.stop();
    setStatus('idle');
  }, []);

  const st = STATUS[status] || STATUS.idle;

  /* ================================================================ */
  return (
    <>
      {/* ===== Floating trigger button ===== */}
      <button
        id="voice-input-btn"
        onClick={() => {
          if (status === 'listening') {
            stopListening();
          } else {
            setIsOpen(true);
            startListening();
          }
        }}
        title="Voice Input – say all values at once!"
        style={{
          position: 'fixed',
          bottom: 28,
          right: 28,
          zIndex: 1000,
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: `2px solid ${st.color}`,
          background: status === 'listening'
            ? 'rgba(239,68,68,0.15)'
            : 'rgba(15,23,42,0.9)',
          backdropFilter: 'blur(20px)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          boxShadow: `0 0 20px ${st.color}55, 0 4px 24px rgba(0,0,0,0.6)`,
          transition: 'all 0.3s ease',
          animation: status === 'listening' ? 'voicePulse 1.2s ease-in-out infinite' : 'none',
        }}
      >
        {status === 'listening' ? '⏹' : '🎙️'}
      </button>

      {/* ===== Info panel ===== */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 96,
            right: 28,
            zIndex: 999,
            width: 340,
            background: 'rgba(13,20,34,0.97)',
            border: `1px solid ${st.color}44`,
            borderRadius: 16,
            padding: '20px 22px',
            backdropFilter: 'blur(24px)',
            boxShadow: `0 0 40px ${st.color}22, 0 8px 40px rgba(0,0,0,0.7)`,
            animation: 'voicePanelIn 0.2s ease',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: st.dot,
                display: 'inline-block',
                boxShadow: `0 0 6px ${st.dot}`,
                animation: status === 'listening' ? 'voicePulse 1s ease-in-out infinite' : 'none',
              }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: st.color }}>{st.label}</span>
            </div>
            <button
              onClick={() => { stopListening(); setIsOpen(false); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', fontSize: 16 }}
            >✕</button>
          </div>

          {/* Last transcript */}
          {lastMsg && (
            <div style={{
              fontSize: 12, color: '#94a3b8',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, padding: '8px 12px', marginBottom: 10,
              fontFamily: 'JetBrains Mono, monospace', wordBreak: 'break-word',
            }}>
              {lastMsg}
            </div>
          )}

          {/* Parsed updates */}
          {updates.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: '#22c55e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                ✅ {updates.length} field{updates.length > 1 ? 's' : ''} updated
              </div>
              {updates.map(u => (
                <div key={u.key} style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 12, color: '#38bdf8',
                  fontFamily: 'JetBrains Mono, monospace',
                  padding: '2px 0',
                }}>
                  <span style={{ color: '#64748b' }}>{u.key}</span>
                  <span>{u.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tip box */}
          <div style={{
            background: 'rgba(56,189,248,0.06)',
            border: '1px solid rgba(56,189,248,0.15)',
            borderRadius: 8, padding: '10px 12px', marginBottom: 14,
          }}>
            <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 600, marginBottom: 4 }}>
              💡 Say all values in ONE sentence
            </div>
            <div style={{ fontSize: 11, color: '#64748b', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1.7 }}>
              "Speed 80 weather 7 road 3 traffic 60 alertness 9"
            </div>
          </div>

          {/* Example commands */}
          <div style={{ fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Examples (single or combined)
          </div>
          {[
            '"Speed 80"',
            '"Weather 7 road 3"',
            '"Traffic 60 alertness 9"',
            '"Speed 100 weather 8 road 6 traffic 80 alertness 2"',
          ].map(cmd => (
            <div key={cmd} style={{ fontSize: 11, color: '#64748b', fontFamily: 'JetBrains Mono, monospace', padding: '2px 0' }}>
              {cmd}
            </div>
          ))}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button
              id="voice-listen-btn"
              disabled={status === 'listening'}
              onClick={startListening}
              style={{
                flex: 1, padding: '10px', borderRadius: 10,
                border: `1px solid ${status === 'listening' ? '#475569' : '#38bdf8'}`,
                background: status === 'listening' ? 'rgba(255,255,255,0.02)' : 'rgba(56,189,248,0.1)',
                color: status === 'listening' ? '#475569' : '#38bdf8',
                fontWeight: 600, fontSize: 13,
                cursor: status === 'listening' ? 'not-allowed' : 'pointer',
                fontFamily: 'Inter, sans-serif', transition: 'all 0.2s',
              }}
            >
              🎙️ Speak
            </button>
            <button
              id="voice-stop-btn"
              disabled={status !== 'listening'}
              onClick={stopListening}
              style={{
                flex: 1, padding: '10px', borderRadius: 10,
                border: `1px solid ${status === 'listening' ? '#ef4444' : '#475569'}`,
                background: status === 'listening' ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.02)',
                color: status === 'listening' ? '#ef4444' : '#475569',
                fontWeight: 600, fontSize: 13,
                cursor: status !== 'listening' ? 'not-allowed' : 'pointer',
                fontFamily: 'Inter, sans-serif', transition: 'all 0.2s',
              }}
            >
              ⏹ Stop
            </button>
          </div>

          {!isSupportedBrowser && (
            <p style={{ marginTop: 12, fontSize: 11, color: '#f97316', textAlign: 'center' }}>
              ⚠️ Use Chrome or Edge for voice support
            </p>
          )}
        </div>
      )}
    </>
  );
}
