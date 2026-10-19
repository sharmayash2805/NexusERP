import React, { useState, useRef, useEffect } from 'react';
import { Terminal, ChevronDown, ChevronRight, Trash2, Cpu, Wrench } from 'lucide-react';
import { AgentAuditLog, AgentName } from '../types/index.ts';

interface AgentTerminalProps {
  logs: AgentAuditLog[];
  onClearLogs?: () => void;
}

export const AgentTerminal: React.FC<AgentTerminalProps> = ({ logs, onClearLogs }) => {
  const [filterAgent, setFilterAgent] = useState<AgentName | 'ALL'>('ALL');
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({});
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const toggleExpand = (id: string) => {
    setExpandedLogIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredLogs = logs.filter(log => {
    if (filterAgent === 'ALL') return true;
    return log.agent_name === filterAgent;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col h-[430px]">
      {/* Terminal Title Bar */}
      <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-xs">
          <Terminal className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-slate-100 font-mono uppercase tracking-wide">
            Live Agent Reasoning &amp; Tool Execution Stream
          </span>
          <span className="text-slate-400 font-mono text-[11px]">
            ({logs.length} events)
          </span>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded p-0.5 text-xs font-mono">
            {(['ALL', 'SD_AGENT', 'PP_AGENT', 'MM_AGENT', 'TMS_AGENT'] as const).map((ag) => (
              <button
                key={ag}
                type="button"
                onClick={() => setFilterAgent(ag)}
                className={`px-2 py-0.5 rounded transition cursor-pointer ${
                  filterAgent === ag
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ag === 'ALL' ? 'All' : ag.replace('_AGENT', '')}
              </button>
            ))}
          </div>

          {onClearLogs && (
            <button
              type="button"
              onClick={onClearLogs}
              className="text-slate-400 hover:text-slate-200 p-1 rounded transition cursor-pointer"
              title="Clear terminal log entries"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Terminal Viewport */}
      <div className="flex-1 p-3.5 overflow-y-auto font-mono text-xs space-y-2 bg-slate-950/90 text-slate-200">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
            <Cpu className="w-8 h-8 mb-2 opacity-30 text-amber-400" />
            <p className="text-xs text-slate-300">No active agent traces in current filter.</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Click &quot;Execute Autonomous Dispatch Pipeline&quot; on the left to stream live agent execution.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isExpanded = expandedLogIds[log.id];
            const timeString = new Date(log.timestamp).toLocaleTimeString();

            return (
              <div
                key={log.id}
                className="border border-slate-800/90 rounded p-2.5 bg-slate-900/90 hover:border-slate-700 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1 text-[11px]">
                  <div className="flex items-center space-x-2">
                    <span className="text-amber-400 font-bold">
                      [{log.agent_name}]
                    </span>
                    <span className="text-emerald-400 font-semibold">
                      {log.action_type}
                    </span>
                    {log.order_id && (
                      <span className="text-slate-400">
                        ({log.order_id})
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400 tabular-nums">2025 · {timeString}</span>
                </div>

                {/* Reasoning prose */}
                <p className="text-slate-200 text-xs leading-relaxed mb-1.5 pl-2.5 border-l-2 border-amber-500/50 font-sans">
                  {log.thought_reasoning}
                </p>

                {/* Tool call button */}
                {log.tool_called && (
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleExpand(log.id)}
                      className="flex items-center space-x-1.5 text-[11px] text-slate-300 hover:text-amber-400 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800 cursor-pointer"
                    >
                      <Wrench className="w-3 h-3 text-amber-400" />
                      <span>fn: {log.tool_called}()</span>
                      {isExpanded ? (
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                      )}
                    </button>

                    {isExpanded && log.payload_json && (
                      <div className="mt-1.5 p-2 rounded bg-black/80 border border-slate-800 text-[11px] overflow-x-auto text-amber-300/90">
                        <pre>{JSON.stringify(log.payload_json, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={terminalBottomRef} />
      </div>
    </div>
  );
};
