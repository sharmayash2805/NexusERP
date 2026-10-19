import React from 'react';
import { ShoppingCart, Factory, PackageCheck, Send, CheckCircle2, Clock } from 'lucide-react';
import { AgentName } from '../types/index.ts';

interface AgentGraphProps {
  activeAgent: AgentName | null;
  agentStates: Record<AgentName, 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR'>;
  currentTool: string | null;
}

export const AgentGraph: React.FC<AgentGraphProps> = ({
  activeAgent,
  agentStates,
  currentTool
}) => {
  const nodes = [
    {
      id: 'SD_AGENT' as AgentName,
      name: 'Sales & Distribution',
      module: 'SAP SD Layer',
      icon: ShoppingCart,
      description: 'Credit limit verification, Sales Area resolution (1100-xx-xx), and Silo stock check.'
    },
    {
      id: 'PP_AGENT' as AgentName,
      name: 'Production Planning',
      module: 'SAP PP Layer',
      icon: Factory,
      description: 'Stoichiometric BOM (OPC/PPC), 1.4× limestone factor, and mill grinding schedule.'
    },
    {
      id: 'MM_AGENT' as AgentName,
      name: 'Materials Management',
      module: 'SAP MM Layer',
      icon: PackageCheck,
      description: 'Vendor reliability matrix, automated PO issuance, and quarry raw replenishment.'
    },
    {
      id: 'TMS_AGENT' as AgentName,
      name: 'Dispatch & TMS',
      module: 'Blue Yonder TMS',
      icon: Send,
      description: 'Dynamic 40T/50T bulker splitting, UHF RFID binding, 64-char IRN & E-Way bills.'
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b border-slate-800 pb-2.5">
        <div className="flex items-center space-x-2 text-xs">
          <span className="font-bold text-slate-100 font-mono uppercase tracking-wide">
            Autonomous Multi-Agent Orchestration Pipeline
          </span>
          <span className="text-slate-700">·</span>
          <span className="text-slate-400 font-mono text-[11px]">State Machine (SD ➔ PP ➔ MM ➔ TMS)</span>
        </div>
        {activeAgent ? (
          <div className="flex items-center space-x-1.5 text-xs text-amber-400 font-mono font-semibold bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/30">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-xs animate-pulse"></span>
            <span>Executing: {activeAgent} {currentTool ? `[${currentTool}]` : ''}</span>
          </div>
        ) : (
          <span className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            Pipeline Ready
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          const state = agentStates[node.id] || 'IDLE';
          const isActive = activeAgent === node.id;
          const isCompleted = state === 'COMPLETED';

          let borderStyle = 'border-slate-800 bg-slate-950/80';
          let statusText = (
            <span className="text-[11px] text-slate-400 font-mono flex items-center space-x-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>Standby</span>
            </span>
          );

          if (isActive) {
            borderStyle = 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/40';
            statusText = (
              <span className="text-[11px] text-amber-400 font-mono font-bold flex items-center space-x-1">
                <span className="animate-spin w-2.5 h-2.5 border-2 border-amber-400 border-t-transparent rounded-full"></span>
                <span>Active</span>
              </span>
            );
          } else if (isCompleted) {
            borderStyle = 'border-emerald-500/40 bg-emerald-950/15';
            statusText = (
              <span className="text-[11px] text-emerald-400 font-mono font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Verified</span>
              </span>
            );
          }

          return (
            <div
              key={node.id}
              className={`rounded p-3 border transition-colors flex flex-col justify-between ${borderStyle}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    STAGE 0{index + 1}
                  </span>
                  {statusText}
                </div>

                <div className="flex items-start space-x-2.5 mb-2">
                  <div className={`p-1.5 rounded border ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : isCompleted
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-100 truncate">
                      {node.name}
                    </h4>
                    <p className="text-[11px] text-amber-400/90 font-mono truncate">
                      {node.module}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {node.description}
                </p>
              </div>

              <div className="mt-3 h-1 w-full bg-slate-800 rounded-xs overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isActive ? 'w-2/3 bg-amber-400' :
                    isCompleted ? 'w-full bg-emerald-400' : 'w-0'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
