// ============================================================
// Mamdani Fuzzy Inference System - Road Accident Risk Predictor
// ============================================================

// --- Membership Functions ---
function trimf(x, a, b, c) {
  // Triangular membership function
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

function trapmf(x, a, b, c, d) {
  // Trapezoidal membership function
  // Support "shoulder" trapezoids where a==b or c==d (common at min/max bounds).
  // In those cases, the membership at the boundary should be 1 (not 0).
  if (x < a || x > d) return 0;
  if (x >= b && x <= c) return 1;
  if (x >= a && x < b) return b === a ? 1 : (x - a) / (b - a);
  if (x > c && x <= d) return d === c ? 1 : (d - x) / (d - c);
  return 0;
}

// --- Input Fuzzification ---

export function fuzzifySpeed(v) {
  // Range: 0–120
  return {
    Low:    trapmf(v,  0,  0, 20, 40),
    Medium: trimf (v, 30, 55, 80),
    High:   trapmf(v, 70, 95, 120, 120),
  };
}

export function fuzzifyWeather(v) {
  // Range: 0–10
  return {
    Clear: trapmf(v, 0, 0, 1.5, 3),
    Rainy: trimf (v, 2, 4.5, 7),
    Foggy: trapmf(v, 6, 8,  10, 10),
  };
}

export function fuzzifyRoad(v) {
  // Range: 0–10
  return {
    Good:     trapmf(v, 0, 0, 1.5, 3),
    Moderate: trimf (v, 2, 4.5, 7),
    Poor:     trapmf(v, 6, 8, 10, 10),
  };
}

export function fuzzifyTraffic(v) {
  // Range: 0–100
  return {
    Low:    trapmf(v,  0,  0, 15, 30),
    Medium: trimf (v, 20, 45, 70),
    High:   trapmf(v, 60, 80, 100, 100),
  };
}

export function fuzzifyAlertness(v) {
  // Range: 0–10
  return {
    Low:    trapmf(v, 0, 0, 1.5, 3),
    Medium: trimf (v, 2, 4.5, 7),
    High:   trapmf(v, 6, 8, 10, 10),
  };
}

// --- Output Membership Functions (for defuzzification) ---
export function outputMF(x, label) {
  switch (label) {
    case 'Low':      return trapmf(x,  0,  0, 15, 25);
    case 'Medium':   return trimf (x, 20, 35, 50);
    case 'High':     return trimf (x, 45, 60, 75);
    case 'Critical': return trapmf(x, 70, 85, 100, 100);
    default:         return 0;
  }
}

// --- Rule Base ---
// Each rule: { conditions: fn(inputs)=>strength, output: label }
function minAnd(...vals) { return Math.min(...vals); }

export function evaluateRules(speed, weather, road, traffic, alertness) {
  const S = fuzzifySpeed(speed);
  const W = fuzzifyWeather(weather);
  const R = fuzzifyRoad(road);
  const T = fuzzifyTraffic(traffic);
  const A = fuzzifyAlertness(alertness);

  const rules = [
    // ====== CRITICAL RISK ======
    { label: 'R1',  desc: 'Speed=High AND Alertness=Low',      strength: minAnd(S.High, A.Low),         output: 'Critical' },
    { label: 'R2',  desc: 'Speed=High AND Weather=Foggy',      strength: minAnd(S.High, W.Foggy),       output: 'Critical' },
    { label: 'R3',  desc: 'Speed=High AND Road=Poor',          strength: minAnd(S.High, R.Poor),        output: 'Critical' },
    { label: 'R4',  desc: 'Traffic=High AND Speed=High',       strength: minAnd(T.High, S.High),        output: 'Critical' },
    { label: 'R5',  desc: 'Alertness=Low AND Weather=Foggy',   strength: minAnd(A.Low, W.Foggy),        output: 'Critical' },
    { label: 'R6',  desc: 'Alertness=Low AND Road=Poor',       strength: minAnd(A.Low, R.Poor),         output: 'Critical' },
    { label: 'R7',  desc: 'Weather=Foggy AND Traffic=High',    strength: minAnd(W.Foggy, T.High),       output: 'Critical' },

    // ====== HIGH RISK ======
    { label: 'R8',  desc: 'Speed=High AND Weather=Rainy',      strength: minAnd(S.High, W.Rainy),       output: 'High' },
    { label: 'R9',  desc: 'Speed=Medium AND Weather=Foggy',    strength: minAnd(S.Medium, W.Foggy),     output: 'High' },
    { label: 'R10', desc: 'Road=Poor AND Traffic=High',        strength: minAnd(R.Poor, T.High),        output: 'High' },
    { label: 'R11', desc: 'Alertness=Low AND Speed=Medium',    strength: minAnd(A.Low, S.Medium),       output: 'High' },
    { label: 'R12', desc: 'Alertness=Low AND Traffic=High',    strength: minAnd(A.Low, T.High),         output: 'High' },
    { label: 'R13', desc: 'Road=Poor AND Weather=Foggy',       strength: minAnd(R.Poor, W.Foggy),       output: 'High' },
    // Standalone: each dangerous variable alone → High baseline
    { label: 'R14', desc: 'Road=Poor (standalone)',            strength: R.Poor,                        output: 'High' },
    { label: 'R15', desc: 'Speed=High (standalone)',           strength: S.High,                        output: 'High' },
    { label: 'R16', desc: 'Traffic=High (standalone)',         strength: T.High,                        output: 'High' },
    { label: 'R17', desc: 'Weather=Foggy (standalone)',        strength: W.Foggy,                       output: 'High' },
    { label: 'R18', desc: 'Alertness=Low (standalone)',        strength: A.Low,                         output: 'High' },

    // ====== MEDIUM RISK ======
    { label: 'R19', desc: 'Speed=Medium AND Traffic=Medium',   strength: minAnd(S.Medium, T.Medium),    output: 'Medium' },
    { label: 'R20', desc: 'Road=Moderate AND Weather=Clear',   strength: minAnd(R.Moderate, W.Clear),   output: 'Medium' },
    { label: 'R21', desc: 'Alertness=Medium (standalone)',     strength: A.Medium,                      output: 'Medium' },
    { label: 'R22', desc: 'Speed=Medium AND Road=Moderate',    strength: minAnd(S.Medium, R.Moderate),  output: 'Medium' },
    { label: 'R23', desc: 'Traffic=Medium AND Weather=Rainy',  strength: minAnd(T.Medium, W.Rainy),     output: 'Medium' },
    // Alert driver downgrades medium-risk situations to Medium (not High)
    { label: 'R24', desc: 'Alertness=High AND Speed=Medium',   strength: minAnd(A.High, S.Medium),      output: 'Medium' },
    { label: 'R25', desc: 'Alertness=High AND Traffic=Medium', strength: minAnd(A.High, T.Medium),      output: 'Medium' },
    { label: 'R26', desc: 'Speed=Low AND Weather=Rainy',       strength: minAnd(S.Low, W.Rainy),        output: 'Medium' },
    { label: 'R27', desc: 'Speed=Low AND Traffic=Medium',      strength: minAnd(S.Low, T.Medium),       output: 'Medium' },
    { label: 'R28', desc: 'Road=Moderate AND Traffic=Medium',  strength: minAnd(R.Moderate, T.Medium),  output: 'Medium' },

    // ====== LOW RISK ======
    { label: 'R29', desc: 'Speed=Low AND Alertness=High',      strength: minAnd(S.Low, A.High),         output: 'Low' },
    { label: 'R30', desc: 'Weather=Clear AND Road=Good',       strength: minAnd(W.Clear, R.Good),       output: 'Low' },
    { label: 'R31', desc: 'Traffic=Low AND Speed=Low',         strength: minAnd(T.Low, S.Low),          output: 'Low' },
    { label: 'R32', desc: 'Alertness=High AND Traffic=Low',    strength: minAnd(A.High, T.Low),         output: 'Low' },
    { label: 'R33', desc: 'Speed=Low AND Road=Good',           strength: minAnd(S.Low, R.Good),         output: 'Low' },
    // Standalone: safe variables alone pull risk toward Low
    { label: 'R34', desc: 'Alertness=High (standalone)',       strength: A.High,                        output: 'Low' },
    { label: 'R35', desc: 'Road=Good (standalone)',            strength: R.Good,                        output: 'Low' },
    { label: 'R36', desc: 'Alertness=High AND Road=Good',      strength: minAnd(A.High, R.Good),        output: 'Low' },
    { label: 'R37', desc: 'Alertness=High AND Weather=Clear',  strength: minAnd(A.High, W.Clear),       output: 'Low' },
    { label: 'R38', desc: 'Road=Good AND Traffic=Low',         strength: minAnd(R.Good, T.Low),         output: 'Low' },
    { label: 'R39', desc: 'Weather=Clear AND Traffic=Low',     strength: minAnd(W.Clear, T.Low),        output: 'Low' },
  ];

  return rules;
}


// --- Aggregated Output Clipped MF per label ---
function getAggregatedOutput(rules) {
  const byLabel = {};
  for (const r of rules) {
    if (!byLabel[r.output]) byLabel[r.output] = 0;
    byLabel[r.output] = Math.max(byLabel[r.output], r.strength); // max aggregation
  }
  return byLabel;
}

// --- Centroid Defuzzification ---
export function defuzzify(rules) {
  const agg = getAggregatedOutput(rules);
  const steps = 500;
  const xMax = 100;
  let num = 0, den = 0;

  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * xMax;
    // Clipped aggregated MF at x
    let mu = 0;
    for (const [label, strength] of Object.entries(agg)) {
      const mfVal = outputMF(x, label);
      mu = Math.max(mu, Math.min(strength, mfVal)); // clip + max
    }
    num += x * mu;
    den += mu;
  }

  return den === 0 ? 0 : num / den;
}

// --- Risk Label from score ---
export function getRiskLabel(score) {
  if (score >= 70) return 'Critical';
  if (score >= 45) return 'High';
  if (score >= 20) return 'Medium';
  return 'Low';
}

// --- Full system evaluation ---
export function evaluateSystem(speed, weather, road, traffic, alertness) {
  const rules = evaluateRules(speed, weather, road, traffic, alertness);
  const score = defuzzify(rules);
  const label = getRiskLabel(score);
  return { score, label, rules };
}

// --- Surface data generator (for 2 inputs, others fixed at midpoint) ---
export function generateSurface(inputA, inputB, fixedValues, resolution = 20) {
  const ranges = {
    speed:     [0, 120],
    weather:   [0, 10],
    road:      [0, 10],
    traffic:   [0, 100],
    alertness: [0, 10],
  };

  const aRange = ranges[inputA];
  const bRange = ranges[inputB];

  const aVals = Array.from({ length: resolution }, (_, i) =>
    aRange[0] + (i / (resolution - 1)) * (aRange[1] - aRange[0])
  );
  const bVals = Array.from({ length: resolution }, (_, i) =>
    bRange[0] + (i / (resolution - 1)) * (bRange[1] - bRange[0])
  );

  const zData = bVals.map(bv =>
    aVals.map(av => {
      const inputs = { ...fixedValues, [inputA]: av, [inputB]: bv };
      return evaluateSystem(inputs.speed, inputs.weather, inputs.road, inputs.traffic, inputs.alertness).score;
    })
  );

  return { xVals: aVals, yVals: bVals, zData };
}
