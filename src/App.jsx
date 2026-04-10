import React, { useState, useMemo } from 'react';
import './index.css';
import { evaluateSystem } from './fuzzyLogic';
import InputPanel    from './components/InputPanel';
import RiskGauge     from './components/RiskGauge';
import RuleViewer    from './components/RuleViewer';
import SurfaceViewer from './components/SurfaceViewer';
import TestScenarios from './components/TestScenarios';
import MFViewer      from './components/MFViewer';
import VoiceInput    from './components/VoiceInput';

const DEFAULT_VALUES = {
  speed:     60,
  weather:   5,
  road:      5,
  traffic:   50,
  alertness: 5,
};

export default function App() {
  const [values, setValues] = useState(DEFAULT_VALUES);

  const handleChange    = (key, val) => setValues(prev => ({ ...prev, [key]: val }));
  const handleScenario  = (vals)     => setValues(vals);

  const { score, label, rules } = useMemo(() =>
    evaluateSystem(values.speed, values.weather, values.road, values.traffic, values.alertness),
    [values]
  );

  const activeRulesCount = rules.filter(r => r.strength > 0.01).length;

  return (
    <div className="app">
      {/* ===== Header ===== */}
      <header className="header">
        <div className="header-badge">
          <span className="dot" />
          Mamdani Fuzzy Inference System · Real-Time Browser Simulation
        </div>
        <h1>Road Accident Risk Predictor</h1>
        <p>
          A real-time Mamdani FIS with 5 input variables, 21 fuzzy rules,
          and centroid defuzzification — running entirely in your browser.
        </p>

        {/* System overview chips */}
        <div className="sys-chips">
          {[
            { icon: '⚙️', label: '5 Inputs' },
            { icon: '📋', label: '21 Rules' },
            { icon: '🔀', label: 'AND = min · OR = max' },
            { icon: '⚖️', label: 'Defuzz = Centroid' },
            { icon: '📐', label: 'Implication = min' },
            { icon: '📊', label: 'Aggregation = max' },
          ].map(c => (
            <span key={c.label} className="sys-chip">
              <span>{c.icon}</span> {c.label}
            </span>
          ))}
        </div>
      </header>

      {/* ===== Top Grid: Inputs + Gauge + Scenarios ===== */}
      <div className="main-grid">
        <InputPanel values={values} onChange={handleChange} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <RiskGauge
            score={score}
            label={label}
            activeRulesCount={activeRulesCount}
            totalRules={rules.length}
          />
          <TestScenarios onSelect={handleScenario} />
        </div>
      </div>

      {/* ===== Output MF Chart ===== */}
      <div className="main-grid" style={{ marginBottom: 20 }}>
        <MFViewer score={score} />
      </div>

      {/* ===== Rule Viewer ===== */}
      <div className="main-grid">
        <RuleViewer rules={rules} />
      </div>

      {/* ===== Surface Viewer ===== */}
      <div className="main-grid">
        <SurfaceViewer currentValues={values} />
      </div>

      {/* ===== Footer ===== */}
      <footer className="footer">
        Road Accident Risk Predictor ·{' '}
        <span>Mamdani FIS</span> · Triangular &amp; Trapezoidal MFs ·{' '}
        <span>Centroid Defuzzification</span> · Pure JavaScript
      </footer>

      {/* ===== Voice Input (floating) ===== */}
      <VoiceInput onChange={handleChange} />
    </div>
  );
}
