# Road Accident Risk Predictor

A browser-based road accident risk prediction system built with a **Mamdani Fuzzy Inference System (FIS)**.

The app uses five real-world driving factors (speed, weather, road condition, traffic density, and driver alertness) to estimate a continuous risk score and classify it into `Low`, `Medium`, `High`, or `Critical`.

## Features

- Real-time risk estimation in the browser
- Mamdani FIS pipeline: fuzzification, rule inference, aggregation, and centroid defuzzification
- 5 input variables with triangular and trapezoidal membership functions
- 39 fuzzy rules with rule firing strengths shown in the UI
- Risk gauge with score + categorical risk label
- Membership function and response surface visualization
- Preset test scenarios for quick experimentation
- Voice-assisted input updates

## Tech Stack

- React
- Vite
- Plotly (`plotly.js-dist-min`) for interactive charts/visuals
- ESLint for linting

## Fuzzy Model Overview

### Inputs

- `speed`: 0-120
- `weather`: 0-10
- `road`: 0-10
- `traffic`: 0-100
- `alertness`: 0-10

### Output

- `risk score`: 0-100
- `risk label`: `Low` / `Medium` / `High` / `Critical`

### Inference Design

- Inference type: **Mamdani**
- Logical AND: `min`
- Implication: `min` (clipping)
- Aggregation: `max`
- Defuzzification: **centroid**

Main fuzzy logic implementation: `src/fuzzyLogic.js`

## Project Structure

```text
.
|- public/
|- src/
|  |- components/
|  |- App.jsx
|  |- fuzzyLogic.js
|  |- index.css
|  `- main.jsx
|- dist/
|- package.json
`- vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Installation

```bash
npm install
```

### Run in Development

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## How to Use

1. Adjust the five inputs in the control panel (or use voice input).
2. Observe the updated risk score and risk category.
3. Inspect active fuzzy rules and their strengths.
4. Explore output membership behavior and response surfaces.
5. Try preset scenarios to compare different driving conditions.

## Notes

- This project is intended for educational/simulation purposes.
- It demonstrates interpretable fuzzy reasoning and should not be used as a real-world safety system without validation and domain testing.
