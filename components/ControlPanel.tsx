import React from 'react';
import { SimulationParams } from '../types';

interface Props {
  params: SimulationParams;
  onChange: (key: keyof SimulationParams, value: number) => void;
}

const ControlPanel: React.FC<Props> = ({ params, onChange }) => {
  const sliders = [
    { key: 'Rn', label: 'Net Radiation (Rn)', min: 0, max: 800, step: 1, unit: 'W/m²' },
    { key: 'G', label: 'Ground Heat Flux (G)', min: -50, max: 100, step: 1, unit: 'W/m²' },
    { key: 'Ta', label: 'Air Temperature (Ta)', min: 0, max: 45, step: 0.1, unit: '°C' },
    { key: 'Ts', label: 'Surface Temperature (Ts)', min: 0, max: 55, step: 0.1, unit: '°C' },
    { key: 'RH', label: 'Relative Humidity (RH)', min: 0, max: 100, step: 1, unit: '%' },
    // P is typically constant in this model context, but we can display it or allow small adjustment
    { key: 'P', label: 'Pressure (P)', min: 80, max: 105, step: 0.1, unit: 'kPa' }, 
  ] as const;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        Input Parameters
      </h2>
      <div className="space-y-6">
        {sliders.map((s) => (
          <div key={s.key}>
            <div className="flex justify-between mb-1">
              <label className="text-sm font-medium text-slate-700">{s.label}</label>
              <span className="text-sm font-bold text-blue-600 font-mono">
                {params[s.key]} <span className="text-slate-400 text-xs font-normal">{s.unit}</span>
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={params[s.key]}
              onChange={(e) => onChange(s.key, parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ControlPanel;