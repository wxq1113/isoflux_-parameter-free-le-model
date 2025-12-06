import React, { useMemo, useState } from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  Label
} from 'recharts';
import { SimulationParams, SimulationResult } from '../types';
import { generateIsenthalp, generateSaturationCurve, es } from '../utils/physics';

interface Props {
  params: SimulationParams;
  result: SimulationResult;
  onParamChange?: (key: keyof SimulationParams, value: number) => void;
}

const TeDiagram: React.FC<Props> = ({ params, result, onParamChange }) => {
  const { Ta, Ts } = params;
  const { Tr, es_Tr, es_Ts, isCondensation } = result;

  // State for drag interaction
  const [isDragging, setIsDragging] = useState(false);
  const [activeParam, setActiveParam] = useState<'Ta' | 'Ts' | null>(null);
  
  // Store initial drag state for 2D movement of Air point
  const [dragStart, setDragStart] = useState<{
    chartY: number; // Pixel Y coordinate at start
    initialEa: number; // Vapor pressure at start
  } | null>(null);

  // Chart bounds with fixed padding to ensure stability during interaction
  const minT = Math.floor(Math.min(Ta, Ts, Tr, 0) - 10);
  const maxT = Math.ceil(Math.max(Ta, Ts, Tr, 45, 55) + 10);
  
  // Y-Axis Domain fixed for stability
  const yMin = -6;
  const yMax = 10;
  
  // Generate data series
  const saturationCurve = useMemo(() => generateSaturationCurve(minT, maxT), [minT, maxT]);
  
  // Use result.ea because it is calculated from RH in App.tsx
  const currentEa = result.ea;

  // 1. Initial Air Isenthalp (through Ta, ea) -> "Air"
  const airIsenthalp = useMemo(() => generateIsenthalp(Ta, currentEa, minT, maxT), [Ta, currentEa, minT, maxT]);
  
  // 2. Initial Surface Isenthalp (through Ts, es(Ts)) -> "Surface"
  const surfaceIsenthalp = useMemo(() => generateIsenthalp(Ts, result.es_Ts, minT, maxT), [Ts, result.es_Ts, minT, maxT]);

  // 3. Equilibrium Isenthalp (through Tr, es(Tr)) -> "Sur_eq"
  const equilibriumIsenthalp = useMemo(() => generateIsenthalp(Tr, es_Tr, minT, maxT), [Tr, es_Tr, minT, maxT]);

  // 4. Dynamic Anchor (Air Equilibrium State) -> "Air_eq"
  // Logic: Through (Tr, ea). If ea > es(Tr), it merges with Equilibrium Isenthalp (clamped)
  const anchorY = isCondensation ? es_Tr : currentEa;
  const dynamicAnchorIsenthalp = useMemo(() => generateIsenthalp(Tr, anchorY, minT, maxT), [Tr, anchorY, minT, maxT]);

  // Drag Handlers
  const handleMouseDown = (e: any) => {
    if (!e || e.activeLabel == null) return;
    const clickX = Number(e.activeLabel);

    const distTa = Math.abs(clickX - Ta);
    const distTs = Math.abs(clickX - Ts);

    // Determine target based on proximity
    const target = distTs < distTa ? 'Ts' : 'Ta';
    
    setActiveParam(target);
    setIsDragging(true);

    if (target === 'Ta') {
        // Initialize 2D drag for Air point
        // We capture the starting pixel Y and starting Ea value
        if (e.chartY !== undefined) {
             setDragStart({
                 chartY: e.chartY,
                 initialEa: result.ea
             });
        }
        
        // Immediate X update
        if (onParamChange) onParamChange('Ta', Math.min(45, Math.max(0, clickX)));
    } else {
        // Surface point only moves along X (saturation curve)
        if (onParamChange) onParamChange('Ts', Math.min(55, Math.max(0, clickX)));
    }
  };

  const handleMouseMove = (e: any) => {
    if (!isDragging || !activeParam || !e || e.activeLabel == null || !onParamChange) return;
    
    const currentX = Number(e.activeLabel);

    if (activeParam === 'Ta') {
        // Update Temperature (X-axis)
        const newTa = Math.min(45, Math.max(0, currentX));
        onParamChange('Ta', Number(newTa.toFixed(1)));

        // Update Vapor Pressure (Y-axis) -> calculate new RH
        if (dragStart && e.chartY !== undefined) {
            const currentPixelY = e.chartY;
            const deltaPixelY = dragStart.chartY - currentPixelY; // Positive = Upward movement
            
            // ESTIMATION of Scale:
            // Chart Container Height = 500px.
            // Plot Area Height approx 420px (accounting for margins/axis).
            // Y-Domain span = 16 (from -6 to 10).
            // Scale ≈ 16 / 420 ≈ 0.038 kPa/pixel.
            const scaleFactor = 0.038; 
            
            let newEa = dragStart.initialEa + (deltaPixelY * scaleFactor);
            // Clamp Ea within chart bounds roughly
            newEa = Math.max(yMin, Math.min(yMax, newEa));
            
            // Calculate required RH for this new Ea at new Ta
            // Ea = es(Ta) * RH/100  =>  RH = (Ea / es(Ta)) * 100
            const satVp = es(newTa);
            let newRH = (newEa / satVp) * 100;
            
            // Clamp RH
            newRH = Math.max(0, Math.min(100, newRH));
            
            onParamChange('RH', Number(newRH.toFixed(1)));
        }

    } else {
        // Update Surface Temp (Ts)
        const newTs = Math.min(55, Math.max(0, currentX));
        onParamChange('Ts', Number(newTs.toFixed(1)));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setActiveParam(null);
    setDragStart(null);
  };

  return (
    <div className="w-full h-[500px] bg-white rounded-lg shadow-sm border border-slate-200 p-4" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-bold text-slate-800">Thermodynamic Phase Space (T-e)</h3>
        <span className="text-xs text-slate-400 italic font-sans">
          Drag <strong>Air</strong> point freely (T & RH), or <strong>Surface</strong> point along saturation.
        </span>
      </div>
      
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          margin={{ top: 20, right: 30, bottom: 20, left: 20 }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="x" 
            type="number" 
            domain={[minT, maxT]} 
            allowDataOverflow={false}
            name="Temperature" 
            unit="°C"
            label={{ value: 'Temperature (°C)', position: 'bottom', offset: 0, style: { fontFamily: '"Times New Roman", Times, serif' } }}
            tick={{ fontFamily: '"Times New Roman", Times, serif' }}
          />
          <YAxis 
            dataKey="y" 
            type="number" 
            domain={[yMin, yMax]} 
            allowDataOverflow={true}
            name="Vapor Pressure" 
            unit="kPa"
            label={{ value: 'Vapor Pressure (kPa)', angle: -90, position: 'insideLeft', style: { fontFamily: '"Times New Roman", Times, serif' } }}
            tick={{ fontFamily: '"Times New Roman", Times, serif' }}
          />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            wrapperStyle={{ fontFamily: '"Times New Roman", Times, serif' }}
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-white p-2 border border-slate-200 shadow-md rounded text-xs z-50">
                    <p className="font-bold">{`T: ${Number(label).toFixed(2)} °C`}</p>
                    {payload.map((entry: any, index: number) => (
                      <p key={index} style={{ color: entry.color }}>
                        {`${entry.name}: ${Number(entry.value).toFixed(3)} kPa`}
                      </p>
                    ))}
                  </div>
                );
              }
              return null;
            }}
          />

          {/* Saturation Curve */}
          <Line 
            data={saturationCurve} 
            type="monotone" 
            dataKey="y" 
            stroke="#2563eb" 
            strokeWidth={3} 
            dot={false} 
            name="Saturation"
            isAnimationActive={false}
          />

          {/* Initial Surface Isenthalp */}
          <Line 
            data={surfaceIsenthalp} 
            dataKey="y" 
            stroke="#ef4444" 
            strokeWidth={2} 
            strokeDasharray="5 5" 
            dot={false} 
            name="Surface"
            isAnimationActive={false}
          />

          {/* Initial Air Isenthalp */}
          <Line 
            data={airIsenthalp} 
            dataKey="y" 
            stroke="#10b981" 
            strokeWidth={2} 
            strokeDasharray="5 5" 
            dot={false} 
            name="Air"
            isAnimationActive={false}
          />

           {/* Equilibrium Isenthalp (Through Eq State) */}
           <Line 
            data={equilibriumIsenthalp} 
            dataKey="y" 
            stroke="#8b5cf6" 
            strokeWidth={2} 
            dot={false} 
            name="Sur_eq"
            isAnimationActive={false}
          />

          {/* Dynamic Anchor Isenthalp (New Visualization) */}
          <Line 
            data={dynamicAnchorIsenthalp} 
            dataKey="y" 
            stroke="#f59e0b" 
            strokeWidth={2} 
            strokeDasharray="3 3"
            dot={false} 
            name="Air_eq"
            isAnimationActive={false}
          />

          {/* Points of Interest */}
          <ReferenceDot x={Ta} y={currentEa} r={5} fill="#10b981" stroke="none">
             <Label value="Air" position="right" offset={10} fill="#10b981" fontSize={12} fontFamily='"Times New Roman", Times, serif' />
          </ReferenceDot>
          <ReferenceDot x={Ts} y={es_Ts} r={5} fill="#ef4444" stroke="none">
             <Label value="Surface" position="top" offset={10} fill="#ef4444" fontSize={12} fontFamily='"Times New Roman", Times, serif' />
          </ReferenceDot>
          <ReferenceDot x={Tr} y={es_Tr} r={5} fill="#8b5cf6" stroke="none">
             <Label value="Eq" position="top" offset={10} fill="#8b5cf6" fontSize={12} fontFamily='"Times New Roman", Times, serif' />
          </ReferenceDot>

          {/* D_iso Visualization */}
          {/* Vertical line at Tr from ea to es(Tr) */}
          <Line
            data={[
                { x: Tr, y: currentEa },
                { x: Tr, y: isCondensation ? currentEa : es_Tr }
            ]}
            dataKey="y"
            stroke="#f59e0b"
            strokeWidth={4}
            dot={false}
            name="D_iso"
            isAnimationActive={false}
          />
          
          {/* Annotations */}
          {isCondensation && (
             <ReferenceDot x={Tr} y={es_Tr} r={0} fill="none">
                 <Label 
                    value="ZERO FLUX / CONDENSATION" 
                    position="insideBottomRight" 
                    fill="#ef4444" 
                    fontWeight="bold"
                    fontFamily='"Times New Roman", Times, serif'
                    offset={20}
                 />
             </ReferenceDot>
          )}

        </ComposedChart>
      </ResponsiveContainer>
      
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm mt-2 justify-center font-serif text-slate-700">
        <div className="flex items-center"><span className="w-3 h-3 bg-blue-600 rounded-full mr-2"></span>Saturation</div>
        <div className="flex items-center"><span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>Surface</div>
        <div className="flex items-center"><span className="w-3 h-3 bg-emerald-500 rounded-full mr-2"></span>Air</div>
        <div className="flex items-center"><span className="w-3 h-3 bg-violet-500 rounded-full mr-2"></span>Sur_eq</div>
        <div className="flex items-center"><span className="w-3 h-1 border-t-2 border-dashed border-amber-500 mr-2"></span>Air_eq</div>
      </div>
    </div>
  );
};

export default TeDiagram;