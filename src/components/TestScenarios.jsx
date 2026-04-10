import React from 'react';

const SCENARIOS = [
  {
    id: 'critical',
    tag: 'Critical',
    name: 'High Speed + Fog + Drowsy',
    desc: 'Speed 110 · Foggy · Low Alertness',
    values: { speed: 110, weather: 9, road: 7, traffic: 75, alertness: 1 },
  },
  {
    id: 'medium',
    tag: 'Medium',
    name: 'Medium Speed + Traffic',
    desc: 'Speed 55 · Rainy · Medium Traffic',
    values: { speed: 55, weather: 4.5, road: 4.5, traffic: 45, alertness: 5 },
  },
  {
    id: 'low',
    tag: 'Low',
    name: 'Low Speed + Clear Weather',
    desc: 'Speed 20 · Clear · Alert Driver',
    values: { speed: 20, weather: 1, road: 1, traffic: 10, alertness: 9 },
  },
];

export default function TestScenarios({ onSelect }) {
  return (
    <div className="card">
      <div className="card-title">
        <span className="icon">🧪</span>
        Quick Test Scenarios
      </div>
      <div className="scenario-btns">
        {SCENARIOS.map(sc => (
          <button
            key={sc.id}
            className="scenario-btn"
            onClick={() => onSelect(sc.values)}
          >
            <div className={`sc-tag ${sc.tag}`}>{sc.tag}</div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
              {sc.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sc.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
