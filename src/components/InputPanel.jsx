import React from 'react';
import {
  fuzzifySpeed, fuzzifyWeather, fuzzifyRoad,
  fuzzifyTraffic, fuzzifyAlertness
} from '../fuzzyLogic';

const sliderConfig = [
  {
    key: 'speed', label: 'Speed', emoji: '🚗',
    min: 0, max: 120, step: 1, unit: 'km/h',
    fuzzify: fuzzifySpeed,
    sets: ['Low', 'Medium', 'High'],
    minLabel: '0 km/h (Safe)',
    maxLabel: '120 km/h (Dangerous)',
    riskDirection: 'up',   // higher value = higher risk
  },
  {
    key: 'weather', label: 'Weather Condition', emoji: '🌦️',
    min: 0, max: 10, step: 0.1, unit: '',
    fuzzify: fuzzifyWeather,
    sets: ['Clear', 'Rainy', 'Foggy'],
    minLabel: '0 = Clear ☀️',
    maxLabel: '10 = Foggy 🌫️',
    riskDirection: 'up',
  },
  {
    key: 'road', label: 'Road Condition', emoji: '🛣️',
    min: 0, max: 10, step: 0.1, unit: '',
    fuzzify: fuzzifyRoad,
    sets: ['Good', 'Moderate', 'Poor'],
    minLabel: '0 = Good Road ✅',
    maxLabel: '10 = Poor Road ⚠️',
    riskDirection: 'up',
  },
  {
    key: 'traffic', label: 'Traffic Density', emoji: '🚦',
    min: 0, max: 100, step: 1, unit: 'v/km',
    fuzzify: fuzzifyTraffic,
    sets: ['Low', 'Medium', 'High'],
    minLabel: '0 = Empty Road',
    maxLabel: '100 = Congested',
    riskDirection: 'up',
  },
  {
    key: 'alertness', label: 'Driver Alertness', emoji: '🧠',
    min: 0, max: 10, step: 0.1, unit: '',
    fuzzify: fuzzifyAlertness,
    sets: ['Low', 'Medium', 'High'],
    minLabel: '0 = Drowsy 😴 (DANGEROUS)',
    maxLabel: '10 = Fully Alert ✅',
    riskDirection: 'down',  // higher value = LOWER risk (alert driver is safe)
  },
];

// Compute a local "risk contribution" color for this slider's current value
function getRiskColor(config, value) {
  const pct = (value - config.min) / (config.max - config.min); // 0→1
  const riskPct = config.riskDirection === 'down' ? 1 - pct : pct;
  if (riskPct < 0.33) return '#22c55e';
  if (riskPct < 0.60) return '#eab308';
  if (riskPct < 0.80) return '#f97316';
  return '#ef4444';
}

function getRiskWord(config, value) {
  const pct = (value - config.min) / (config.max - config.min);
  const riskPct = config.riskDirection === 'down' ? 1 - pct : pct;
  if (riskPct < 0.33) return '✅ Safe';
  if (riskPct < 0.60) return '⚠️ Moderate';
  if (riskPct < 0.80) return '🔶 Risky';
  return '🚨 Dangerous';
}

function SliderItem({ config, value, onChange }) {
  const fuzzy = config.fuzzify(value);
  const pct = ((value - config.min) / (config.max - config.min)) * 100;
  const displayVal = Number.isInteger(config.step) ? Math.round(value) : value.toFixed(1);
  const riskColor = getRiskColor(config, value);
  const riskWord  = getRiskWord(config, value);

  return (
    <div className="slider-group">
      <div className="slider-header">
        <span className="slider-label">
          <span className="emoji">{config.emoji}</span>
          {config.label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: '11px', fontWeight: 600, color: riskColor,
            fontFamily: 'JetBrains Mono', transition: 'color 0.3s',
            background: `${riskColor}18`, border: `1px solid ${riskColor}44`,
            borderRadius: 6, padding: '2px 8px',
          }}>
            {riskWord}
          </span>
          <span className="slider-value">
            {displayVal}{config.unit && ` ${config.unit}`}
          </span>
        </div>
      </div>

      {/* Range labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{config.minLabel}</span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{config.maxLabel}</span>
      </div>

      <div className="slider-track">
        <div className="slider-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, #06b6d4, ${riskColor})` }} />
        <input
          type="range"
          min={config.min}
          max={config.max}
          step={config.step}
          value={value}
          onChange={e => onChange(config.key, parseFloat(e.target.value))}
        />
      </div>

      <div className="slider-fuzzy-tags">
        {config.sets.map(set => (
          <span
            key={set}
            className={`fuzzy-tag ${fuzzy[set] > 0.01 ? 'active' : 'inactive'}`}
          >
            {set}
            {fuzzy[set] > 0.01 && (
              <span style={{ marginLeft: 4, opacity: 0.7 }}>
                {(fuzzy[set]).toFixed(2)}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function InputPanel({ values, onChange }) {
  return (
    <div className="card">
      <div className="card-title">
        <span className="icon">⚙️</span>
        Input Variables
        {/* <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>
          ← drag sliders to adjust
        </span> */}
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex', gap: 16, marginBottom: 18, padding: '10px 14px',
        background: 'rgba(255,255,255,0.03)', borderRadius: 8,
        border: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap',
      }}>
        {[
          { color: '#22c55e', label: 'Safe' },
          { color: '#eab308', label: 'Moderate Risk' },
          { color: '#f97316', label: 'High Risk' },
          { color: '#ef4444', label: 'Dangerous' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.label}</span>
          </div>
        ))}
        <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
          🧠 Note: Higher Alertness = Safer (inverse of others)
        </span>
      </div>

      {sliderConfig.map(cfg => (
        <SliderItem
          key={cfg.key}
          config={cfg}
          value={values[cfg.key]}
          onChange={onChange}
        />
      ))}
    </div>
  );
}
