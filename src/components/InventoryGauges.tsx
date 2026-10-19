import React from 'react';
import { Material } from '../types/index.ts';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface InventoryGaugesProps {
  materials: Material[];
}

export const InventoryGauges: React.FC<InventoryGaugesProps> = ({ materials }) => {
  const fgMaterials = materials.filter(m => m.category === 'FG');
  const sfgMaterials = materials.filter(m => m.category === 'SFG');
  const rawMaterials = materials.filter(m => m.category === 'RAW');

  const renderSection = (title: string, subtitle: string, items: Material[]) => {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-100 font-mono uppercase tracking-wide">
            {title}
          </span>
          <span className="text-slate-400 font-mono text-[11px]">
            {subtitle}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {items.map((mat) => {
            const isBreached = mat.current_stock_tonnes <= mat.safety_threshold_tonnes;
            const maxVal = Math.max(mat.safety_threshold_tonnes * 2, mat.current_stock_tonnes * 1.25, 100);
            const percentage = Math.min(100, Math.round((mat.current_stock_tonnes / maxVal) * 100));
            const thresholdPercentage = Math.min(100, Math.round((mat.safety_threshold_tonnes / maxVal) * 100));

            return (
              <div
                key={mat.id}
                className={`p-2.5 rounded border transition-colors ${
                  isBreached 
                    ? 'border-rose-500/50 bg-rose-950/25' 
                    : 'border-slate-800 bg-slate-950/90 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <div className="truncate pr-1">
                    <span className="text-xs font-bold text-slate-100 font-mono block truncate" title={mat.name}>
                      {mat.code}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate block" title={mat.name}>
                      {mat.name}
                    </span>
                  </div>
                  {isBreached ? (
                    <span className="text-rose-400 shrink-0" title="Stock below plant safety threshold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="text-emerald-400 shrink-0">
                      <CheckCircle className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div className="flex items-baseline justify-between font-mono my-1 text-xs">
                  <span className={`font-bold tabular-nums ${isBreached ? 'text-rose-400' : 'text-amber-400'}`}>
                    {mat.current_stock_tonnes.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">MT</span>
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    Min: {mat.safety_threshold_tonnes}T
                  </span>
                </div>

                {/* Meter Bar */}
                <div className="relative h-1.5 bg-slate-800 rounded-xs overflow-hidden mt-1.5">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isBreached ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                    style={{ left: `${thresholdPercentage}%` }}
                    title={`Safety Threshold: ${mat.safety_threshold_tonnes}T`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3.5">
      {renderSection('Finished Goods (FG Silos)', 'Outbound Cement Silos', fgMaterials)}
      <div className="border-t border-slate-800 pt-3">
        {renderSection('Semi-Finished Goods (SFG)', 'Rotary Kiln Clinker', sfgMaterials)}
      </div>
      <div className="border-t border-slate-800 pt-3">
        {renderSection('Raw Materials (Inbound)', 'Quarries & Thermal Plants', rawMaterials)}
      </div>
    </div>
  );
};
