export interface SimulationParams {
  Rn: number; // Net Radiation (W/m2)
  G: number;  // Ground Heat Flux (W/m2)
  Ta: number; // Air Temp (C)
  Ts: number; // Surface Temp (C)
  RH: number; // Relative Humidity (%)
  P: number;  // Pressure (kPa)
}

export interface SimulationResult {
  Tr: number;      // Equilibrium Temp (C)
  es_Tr: number;   // Saturation VP at Tr (kPa)
  es_Ts: number;   // Saturation VP at Ts (kPa)
  ea: number;      // Actual Vapor Pressure (kPa) - Calculated from RH
  D_total: number; // Total thermodynamic distance
  D_iso: number;   // Isothermal driving distance
  D_raw: number;   // Raw distance before constraint
  LE_iso: number;  // Latent Heat Flux (W/m2)
  isCondensation: boolean;
}

export interface Point {
  x: number;
  y: number;
}