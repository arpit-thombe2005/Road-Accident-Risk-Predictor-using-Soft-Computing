import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { generateSurface } from '../fuzzyLogic';

const COMBOS = [
  {
    id: 'speed_traffic',
    label: 'Speed vs Traffic',
    inputA: 'speed',
    inputB: 'traffic',
    xLabel: 'Speed (km/h)',
    yLabel: 'Traffic Density (v/km)',
  },
  {
    id: 'speed_weather',
    label: 'Speed vs Weather',
    inputA: 'speed',
    inputB: 'weather',
    xLabel: 'Speed (km/h)',
    yLabel: 'Weather Condition',
  },
  {
    id: 'alertness_weather',
    label: 'Alertness vs Weather',
    inputA: 'alertness',
    inputB: 'weather',
    xLabel: 'Driver Alertness',
    yLabel: 'Weather Condition',
  },
];

const FIXED_DEFAULTS = {
  speed: 60,
  weather: 5,
  road: 5,
  traffic: 50,
  alertness: 5,
};

export default function SurfaceViewer({ currentValues }) {
  const [activeCombo, setActiveCombo] = useState(COMBOS[0]);
  const plotRef = useRef(null);

  useEffect(() => {
    if (!plotRef.current) return;

    const fixed = { ...FIXED_DEFAULTS };
    const { xVals, yVals, zData } = generateSurface(
      activeCombo.inputA,
      activeCombo.inputB,
      fixed,
      25
    );

    const data = [{
      type: 'surface',
      x: xVals,
      y: yVals,
      z: zData,
      colorscale: [
        [0,    '#22c55e'],
        [0.25, '#eab308'],
        [0.5,  '#f97316'],
        [1,    '#ef4444'],
      ],
      cmin: 0,
      cmax: 100,
      showscale: true,
      colorbar: {
        title: { text: 'Risk Score', font: { color: '#94a3b8', size: 11 } },
        tickfont: { color: '#94a3b8', size: 10, family: 'JetBrains Mono' },
        bgcolor: 'transparent',
        outlinecolor: 'rgba(255,255,255,0.08)',
        thickness: 12,
      },
      lighting: {
        ambient: 0.8,
        diffuse: 0.5,
        roughness: 0.5,
        specular: 0.3,
      },
      opacity: 0.92,
      contours: {
        z: {
          show: true,
          usecolormap: true,
          highlightcolor: '#38bdf8',
          project: { z: true },
        },
      },
    }];

    const layout = {
      paper_bgcolor: 'transparent',
      plot_bgcolor:  'transparent',
      margin: { t: 10, l: 0, r: 0, b: 10 },
      scene: {
        xaxis: {
          title: { text: activeCombo.xLabel, font: { color: '#94a3b8', size: 11 } },
          tickfont: { color: '#475569', size: 9, family: 'JetBrains Mono' },
          gridcolor: 'rgba(255,255,255,0.06)',
          zerolinecolor: 'rgba(255,255,255,0.1)',
          backgroundcolor: 'rgba(7,11,20,0.6)',
        },
        yaxis: {
          title: { text: activeCombo.yLabel, font: { color: '#94a3b8', size: 11 } },
          tickfont: { color: '#475569', size: 9, family: 'JetBrains Mono' },
          gridcolor: 'rgba(255,255,255,0.06)',
          zerolinecolor: 'rgba(255,255,255,0.1)',
          backgroundcolor: 'rgba(7,11,20,0.6)',
        },
        zaxis: {
          title: { text: 'Risk Score', font: { color: '#94a3b8', size: 11 } },
          tickfont: { color: '#475569', size: 9, family: 'JetBrains Mono' },
          gridcolor: 'rgba(255,255,255,0.06)',
          range: [0, 100],
          backgroundcolor: 'rgba(7,11,20,0.6)',
        },
        bgcolor: 'rgba(7,11,20,0.0)',
        camera: { eye: { x: 1.8, y: 1.8, z: 1.0 }, center: { x: 0, y: 0, z: -0.2 } },
      },
      font: { family: 'Inter, sans-serif' },
    };

    const config = {
      displayModeBar: false,
      responsive: true,
    };

    Plotly.react(plotRef.current, data, layout, config);
  }, [activeCombo]);

  return (
    <div className="card full-width">
      <div className="card-title">
        <span className="icon">📈</span>
        Surface Viewer
        <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '11px', marginLeft: 8 }}>
          (other inputs fixed at midpoint)
        </span>
      </div>

      <div className="tabs">
        {COMBOS.map(c => (
          <button
            key={c.id}
            className={`tab-btn ${activeCombo.id === c.id ? 'active' : ''}`}
            onClick={() => setActiveCombo(c)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="plotly-container" ref={plotRef} style={{ height: '420px' }} />
    </div>
  );
}
