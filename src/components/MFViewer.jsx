import React, { useMemo } from 'react';
import { outputMF } from '../fuzzyLogic';

const OUTPUT_SETS = [
  { label: 'Low',      color: '#22c55e' },
  { label: 'Medium',   color: '#eab308' },
  { label: 'High',     color: '#f97316' },
  { label: 'Critical', color: '#ef4444' },
];

const WIDTH  = 400;
const HEIGHT = 100;
const PAD    = { l: 8, r: 8, t: 14, b: 24 };

function toSVG(x, y, xMax, yMax) {
  const px = PAD.l + ((x / xMax) * (WIDTH  - PAD.l - PAD.r));
  const py = PAD.t + ((1 - y / yMax) * (HEIGHT - PAD.t - PAD.b));
  return [px, py];
}

function buildPath(label) {
  const points = [];
  for (let i = 0; i <= 200; i++) {
    const x = (i / 200) * 100;
    const y = outputMF(x, label);
    points.push(toSVG(x, y, 100, 1));
  }
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

function buildFill(label, color) {
  const pts = [];
  for (let i = 0; i <= 200; i++) {
    const x = (i / 200) * 100;
    const y = outputMF(x, label);
    pts.push(toSVG(x, y, 100, 1));
  }
  const [startX] = toSVG(0,  0, 100, 1);
  const [endX]   = toSVG(100,0, 100, 1);
  const baseY    = toSVG(0,  0, 100, 1)[1];
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
    + ` L ${endX.toFixed(1)} ${baseY.toFixed(1)} L ${startX.toFixed(1)} ${baseY.toFixed(1)} Z`;
}

export default function MFViewer({ score }) {
  const paths = useMemo(() =>
    OUTPUT_SETS.map(s => ({
      ...s,
      linePath: buildPath(s.label),
      fillPath: buildFill(s.label, s.color),
      mu: outputMF(score, s.label),
    })),
    [score]
  );

  // Scale ticks
  const xTicks = [0, 25, 50, 75, 100];

  return (
    <div className="card">
      <div className="card-title">
        <span className="icon">〰️</span>
        Output Membership Functions
        <span style={{ marginLeft: 'auto', fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)' }}>
          Accident Risk Level (0–100)
        </span>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        style={{ display: 'block', overflow: 'visible' }}
      >
        {/* Grid lines */}
        {xTicks.map(t => {
          const [x] = toSVG(t, 0, 100, 1);
          const [, yTop] = toSVG(t, 1, 100, 1);
          const [, yBot] = toSVG(t, 0, 100, 1);
          return (
            <g key={t}>
              <line x1={x} y1={yTop} x2={x} y2={yBot}
                stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="3,3" />
              <text x={x} y={yBot + 10} textAnchor="middle" fill="rgba(255,255,255,0.3)"
                fontSize="8" fontFamily="JetBrains Mono">{t}</text>
            </g>
          );
        })}

        {/* MF fills */}
        {paths.map(p => (
          <path key={p.label + 'fill'} d={p.fillPath}
            fill={p.color} opacity={0.12} />
        ))}

        {/* MF lines */}
        {paths.map(p => (
          <path key={p.label + 'line'} d={p.linePath}
            fill="none" stroke={p.color} strokeWidth="1.8"
            opacity={p.mu > 0.01 ? 1 : 0.35} />
        ))}

        {/* Score vertical line */}
        {(() => {
          const [sx, ] = toSVG(score, 0, 100, 1);
          const [, yTop] = toSVG(score, 1, 100, 1);
          const [, yBot] = toSVG(score, 0, 100, 1);
          return (
            <g>
              <line x1={sx} y1={yTop} x2={sx} y2={yBot}
                stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,3"
                style={{ filter: 'drop-shadow(0 0 4px #38bdf8)' }} />
              <circle cx={sx} cy={yTop} r="3" fill="#38bdf8"
                style={{ filter: 'drop-shadow(0 0 4px #38bdf8)' }} />
            </g>
          );
        })()}
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
        {paths.map(p => (
          <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 24, height: 3, borderRadius: 2, background: p.color,
              opacity: p.mu > 0.01 ? 1 : 0.35 }} />
            <span style={{ fontSize: 11, color: p.mu > 0.01 ? p.color : 'var(--text-muted)',
              fontFamily: 'JetBrains Mono', fontWeight: 600, transition: 'color 0.3s' }}>
              {p.label}
              {p.mu > 0.01 && (
                <span style={{ marginLeft: 4, opacity: 0.7 }}> μ={p.mu.toFixed(2)}</span>
              )}
            </span>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 2, height: 14, background: '#38bdf8', borderRadius: 1 }} />
          <span style={{ fontSize: 11, color: '#38bdf8', fontFamily: 'JetBrains Mono' }}>
            Score = {score.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
}
