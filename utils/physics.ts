import { SimulationParams, SimulationResult, Point } from '../types';

const GAMMA = 0.066; // Psychrometric constant kPa/K

// Magnus formula for saturation vapor pressure
export const es = (T: number): number => {
  return 0.6108 * Math.exp((17.27 * T) / (T + 237.3));
};

// Root solver for Tr
// f(Tr) = es(Tr) + 2*gamma*Tr - [es(Ts) + gamma(Ts + Ta)] = 0
const solveTr = (Ta: number, Ts: number): number => {
  const K = es(Ts) + GAMMA * (Ts + Ta);
  
  // Bisection method
  let low = -10;
  let high = 60;
  let mid = 0;
  const tolerance = 0.0001;
  const maxIter = 100;

  for (let i = 0; i < maxIter; i++) {
    mid = (low + high) / 2;
    const val = es(mid) + 2 * GAMMA * mid - K;

    if (Math.abs(val) < tolerance) {
      return mid;
    }

    if (val < 0) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return mid;
};

export const calculateModel = (params: SimulationParams): SimulationResult => {
  const { Rn, G, Ta, Ts, RH } = params;
  
  // Calculate ea from RH and Ta
  // ea = es(Ta) * (RH / 100)
  const es_Ta = es(Ta);
  const ea = es_Ta * (RH / 100);

  // Step 1: Solve Equilibrium Temperature (Tr)
  const Tr = solveTr(Ta, Ts);
  const es_Tr = es(Tr);
  const es_Ts = es(Ts);

  // Step 2: Calculate Distances
  const D_total = (es_Ts - ea) + GAMMA * (Ts - Ta);
  const D_raw = es_Tr - ea;

  // Step 3: Supersaturation Constraint
  // Evaporation cannot occur if ea > es(Tr)
  const D_iso = Math.max(0, D_raw);
  const isCondensation = D_raw <= 0;

  // Step 4: Final Flux
  let LE_iso = 0;
  // Protect against division by zero if D_total is extremely small (unlikely in normal bounds but good practice)
  if (Math.abs(D_total) > 1e-6) {
    LE_iso = (Rn - G) * (D_iso / D_total);
  } else {
    LE_iso = 0; 
  }

  return {
    Tr,
    es_Tr,
    es_Ts,
    ea,
    D_total,
    D_iso,
    D_raw,
    LE_iso,
    isCondensation
  };
};

// Helper to generate line data for charts
// Generates a line segment with slope -GAMMA passing through (x0, y0)
export const generateIsenthalp = (x0: number, y0: number, xMin: number, xMax: number): Point[] => {
    // y - y0 = m(x - x0) => y = y0 + m(x - x0)
    // m = -GAMMA
    const p1 = { x: xMin, y: y0 - GAMMA * (xMin - x0) };
    const p2 = { x: xMax, y: y0 - GAMMA * (xMax - x0) };
    return [p1, p2];
};

export const generateSaturationCurve = (minT: number, maxT: number): Point[] => {
  const points: Point[] = [];
  const step = 0.5;
  for (let t = minT; t <= maxT; t += step) {
    points.push({ x: t, y: es(t) });
  }
  return points;
};