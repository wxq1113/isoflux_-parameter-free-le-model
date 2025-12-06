import React from 'react';
import { SimulationResult, SimulationParams } from '../types';

interface Props {
  result: SimulationResult;
  params: SimulationParams;
}

const ResultsPanel: React.FC<Props> = ({ result, params }) => {
  const { LE_iso, D_iso, D_total, Tr, isCondensation } = result;
  const availableEnergy = params.Rn - params.G;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className={`p-4 rounded-lg border ${isCondensation ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'}`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">LE_iso (Flux)</p>
        <div className="text-2xl font-bold text-slate-900">
            {LE_iso.toFixed(1)} <span className="text-sm font-normal text-slate-500">W/m²</span>
        </div>
        {isCondensation && <span className="text-xs text-red-600 font-bold">Condensation Blocked</span>}
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Equilibrium Temp (Tr)</p>
        <div className="text-2xl font-bold text-slate-900">
          {Tr.toFixed(2)} <span className="text-sm font-normal text-slate-500">°C</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Ratio (D_iso/D_tot)</p>
        <div className="text-2xl font-bold text-slate-900">
            {D_total !== 0 ? (D_iso / D_total).toFixed(3) : '0.000'}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Available Energy</p>
        <div className="text-2xl font-bold text-slate-900">
          {availableEnergy.toFixed(0)} <span className="text-sm font-normal text-slate-500">W/m²</span>
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;
