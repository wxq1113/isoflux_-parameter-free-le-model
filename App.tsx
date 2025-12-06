import React, { useState, useEffect } from 'react';
import ControlPanel from './components/ControlPanel';
import ResultsPanel from './components/ResultsPanel';
import TeDiagram from './components/TeDiagram';
import TheorySection from './components/TheorySection';
import { SimulationParams, SimulationResult } from './types';
import { calculateModel } from './utils/physics';

const App: React.FC = () => {
  // Initial state based on typical values
  const [params, setParams] = useState<SimulationParams>({
    Rn: 400,
    G: 20,
    Ta: 25,
    Ts: 30,
    RH: 50, // Default RH percentage
    P: 101.3,
  });

  const [result, setResult] = useState<SimulationResult>(calculateModel(params));

  // Recalculate whenever params change
  useEffect(() => {
    const res = calculateModel(params);
    setResult(res);
  }, [params]);

  const handleParamChange = (key: keyof SimulationParams, value: number) => {
    setParams((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            IsoFlux Model
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            Parameter-free Isothermal Latent Heat Flux ($LE_&#123;iso&#125;$) Simulation
          </p>
        </header>

        <main>
          {/* Top Section: Metrics */}
          <ResultsPanel result={result} params={params} />

          {/* Middle Section: Controls & Visualization */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Controls */}
            <div className="lg:col-span-4">
              <ControlPanel params={params} onChange={handleParamChange} />
              
              <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800">
                <p className="font-semibold mb-2">Quick Guide:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Adjust <strong>Rn</strong> and <strong>G</strong> to change available energy.</li>
                  <li><strong>Ta</strong> and <strong>Ts</strong> define the thermal gradient.</li>
                  <li><strong>RH</strong> sets the relative humidity (calculates ea).</li>
                  <li>Observe the <strong>Condensation Constraint</strong> when <em>RH</em> is high relative to the equilibrium state.</li>
                  <li><strong>Interactive Chart:</strong> Click on the graph to quickly adjust <em>Ta</em> or <em>Ts</em>.</li>
                </ul>
              </div>
            </div>

            {/* Right: Charts */}
            <div className="lg:col-span-8">
              <TeDiagram 
                params={params} 
                result={result} 
                onParamChange={handleParamChange}
              />
            </div>
          </div>

          {/* Bottom Section: Theory */}
          <TheorySection />
        </main>

        <footer className="mt-12 text-center text-slate-400 text-sm border-t border-slate-200 pt-6">
          <p>© 2024 IsoFlux Scientific. Built with React, Tailwind, and Recharts.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;