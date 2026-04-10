import React from 'react';

const THRESHOLD = 0.01;

export default function RuleViewer({ rules }) {
  const sorted = [...rules].sort((a, b) => b.strength - a.strength);
  const firingCount = sorted.filter(r => r.strength > THRESHOLD).length;

  return (
    <div className="card full-width">
      <div className="card-title">
        <span className="icon">📋</span>
        Rule Viewer
        <span style={{ marginLeft: 'auto', fontFamily: 'JetBrains Mono', fontSize: '12px', fontWeight: 600, color: 'var(--accent-blue)' }}>
          {firingCount} / {rules.length} firing
        </span>
      </div>

      <div className="rules-grid">
        {sorted.map(rule => {
          const firing = rule.strength > THRESHOLD;
          return (
            <div key={rule.label} className={`rule-item ${firing ? 'firing' : ''}`}>
              <div className={`rule-strength-bar ${rule.output}`}>
                {rule.strength > THRESHOLD ? rule.strength.toFixed(2) : '—'}
              </div>

              <div className="rule-info">
                <div className="rule-label">{rule.label}</div>
                <div className="rule-desc" title={`IF ${rule.desc} → ${rule.output}`}>
                  IF {rule.desc}
                </div>
                <div className="rule-strength-fill"
                  style={{ width: `${rule.strength * 100}%` }} />
              </div>

              <div className={`rule-output-tag ${rule.output}`}>
                {rule.output}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
