import React from 'react';

const RISK_COLORS = {
  Low:      '#22c55e',
  Medium:   '#eab308',
  High:     '#f97316',
  Critical: '#ef4444',
};

const RISK_ICONS = {
  Low:      '✅',
  Medium:   '⚠️',
  High:     '🔶',
  Critical: '🚨',
};

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const s = polarToCartesian(cx, cy, r, startAngle);
  const e = polarToCartesian(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

export default function RiskGauge({ score, label, activeRulesCount, totalRules }) {
  const color = RISK_COLORS[label] || '#38bdf8';

  // Gauge goes from -210 deg to 30 deg (240 deg arc) → map 0–100 to that
  const minAngle = -210;
  const maxAngle = 30;
  const clampedScore = Math.max(0, Math.min(100, score));
  const pct = clampedScore / 100; // 0→1
  const angle = minAngle + pct * (maxAngle - minAngle);

  const cx = 130, cy = 145, r = 100;
  const trackArc = describeArc(cx, cy, r, minAngle + 90, maxAngle + 90);

  // Needle
  const needleLen = 85;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="card-title" style={{ width: '100%' }}>
        <span className="icon">📊</span>
        Risk Assessment
      </div>

      <div className="gauge-svg-wrap">
        <svg width="260" height="160" viewBox="0 0 260 160">
          {/* Track */}
          <path
            d={trackArc}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Zone coloring: Low/Med/High/Critical */}
          {[
            { end: -150, color: '#22c55e20' },
            { end:  -90, color: '#eab30820' },
            { end:  -30, color: '#f9731620' },
            { end:   30, color: '#ef444420' },
          ].map((zone, i, arr) => {
            const start = i === 0 ? -210 : arr[i - 1].end;
            return (
              <path
                key={i}
                d={describeArc(cx, cy, r, start + 90, zone.end + 90)}
                fill="none"
                stroke={zone.color}
                strokeWidth="22"
                strokeLinecap="butt"
              />
            );
          })}

          {/* Fill arc */}
          <path
            d={trackArc}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - pct}
            style={{
              filter: `drop-shadow(0 0 8px ${color})`,
              opacity: pct === 0 ? 0 : 1,
              transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease, opacity 0.2s ease',
            }}
          />

          {/* Needle */}
          <line
            x1={cx} y1={cy}
            x2={cx} y2={cy - needleLen}
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${angle + 90} ${cx} ${cy})`}
            style={{ transition: 'stroke 0.3s ease', filter: `drop-shadow(0 0 4px ${color})` }}
          />
          <circle cx={cx} cy={cy} r="8" fill={color} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
          <circle cx={cx} cy={cy} r="4" fill="#070b14" />

          {/* Scale labels */}
          {[
            { angle: -210, label: '0' },
            { angle: -150, label: '25' },
            { angle:  -90, label: '50' },
            { angle:  -30, label: '75' },
            { angle:   30, label: '100' },
          ].map(({ angle: a, label: l }) => {
            const rad = (a * Math.PI) / 180;
            const lx = cx + (r + 18) * Math.sin(rad);
            const ly = cy - (r + 18) * Math.cos(rad);
            return (
              <text key={l} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
                fontSize="9" fill="rgba(255,255,255,0.3)" fontFamily="JetBrains Mono">
                {l}
              </text>
            );
          })}
        </svg>

        <div className="gauge-score-overlay">
          <div className="gauge-score-num" style={{ color: color, WebkitTextFillColor: color }}>
            {clampedScore.toFixed(1)}
          </div>
          <div className="gauge-score-label">Risk Score</div>
        </div>
      </div>

      <div className={`risk-badge ${label}`}>
        {RISK_ICONS[label]} {label} Risk
      </div>

      <div className="risk-stats">
        <div className="stat-box">
          <div className="stat-val" style={{ color }}>
            {activeRulesCount}
          </div>
          <div className="stat-key">Active Rules</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{totalRules}</div>
          <div className="stat-key">Total Rules</div>
        </div>
      </div>
    </div>
  );
}
