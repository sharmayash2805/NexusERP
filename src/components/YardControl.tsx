import React from 'react';
import { TransporterFleet, ShipmentLoad, GateStage, UserRole } from '../types/index.ts';
import { 
  Truck, 
  Radio, 
  Scale, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  QrCode, 
  ShieldAlert
} from 'lucide-react';

interface YardControlProps {
  fleet: TransporterFleet[];
  loads: ShipmentLoad[];
  onAdvanceTruck: (loadId: string, nextStage: GateStage) => Promise<void>;
  onSimulateBottleneck: (vehicleId: string) => Promise<void>;
  onResolveBottleneck: (vehicleId: string) => Promise<void>;
  currentRole?: UserRole;
}

const STAGES: GateStage[] = [
  'YARDGATE_IN',
  'TARE_WEIGHED',
  'LOADING',
  'GROSS_WEIGHED',
  'GATE_OUT'
];

export const YardControl: React.FC<YardControlProps> = ({
  fleet,
  loads,
  onAdvanceTruck,
  onSimulateBottleneck,
  onResolveBottleneck,
  currentRole = 'PLANT_ADMIN'
}) => {
  const getNextStage = (current: GateStage): GateStage | null => {
    const idx = STAGES.indexOf(current);
    if (idx === -1 || idx >= STAGES.length - 1) return null;
    return STAGES[idx + 1];
  };

  const canOperateYard = currentRole === 'PLANT_ADMIN' || currentRole === 'TRANSPORTER';

  return (
    <div className="p-6 max-w-[1700px] mx-auto space-y-5">
      
      {/* Top Yard Telemetry Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-100 font-mono">
                ACCSYS Yard, UHF RFID Gate &amp; Weighbridge Control (2025)
              </h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                Role: {currentRole}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              WB-01 (Tare) &amp; WB-02 (Gross) telemetry, fixed UHF RFID reader watchdog (&gt;40s latency alert), and cryptographic QR bypass pass
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <div className="bg-slate-950 px-3 py-2 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Total Registered Fleet</span>
            <strong className="text-slate-100 text-sm tabular-nums">{fleet.length} Bulkers</strong>
          </div>
          <div className="bg-slate-950 px-3 py-2 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Active Yard Loads</span>
            <strong className="text-amber-400 text-sm tabular-nums">{loads.length} In Pipeline</strong>
          </div>
        </div>
      </div>

      {/* Active Bulker Stage Progression Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <span className="text-xs font-bold text-slate-100 uppercase font-mono">
            Active Bulkers in Plant Yard &amp; Weighbridge Bays ({loads.length})
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            {canOperateYard
              ? 'Authorized to advance Gate Stages and trigger/resolve RFID bottlenecks'
              : 'Read-Only View for DO Officer (Switch to Plant Admin or Transporter to operate hardware)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loads.map((load) => {
            const vehicle = fleet.find(v => v.id === load.vehicle_id);
            const isBottlenecked = vehicle?.bottleneck_flag;
            const nextStage = getNextStage(load.gate_status);

            return (
              <div
                key={load.load_id}
                className={`p-4 rounded-lg border transition flex flex-col justify-between space-y-3 font-mono ${
                  isBottlenecked
                    ? 'bg-rose-950/30 border-rose-500/60 ring-1 ring-rose-500/40'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Truck className="w-4 h-4 text-amber-400" />
                      <strong className="text-sm text-slate-100">{load.vehicle_no}</strong>
                    </div>
                    <span className="text-[11px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                      {load.load_id}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 truncate">
                    Carrier: <span className="text-slate-200">{load.transporter_name}</span>
                  </div>

                  {/* Weighbridge Telemetry Box */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded border border-slate-800 text-center text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">WB-01 Tare</span>
                      <strong className="text-slate-100 tabular-nums">{load.tare_weight}T</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">WB-02 Gross</span>
                      <strong className="text-slate-100 tabular-nums">{load.gross_weight}T</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-400 block">Net Cement</span>
                      <strong className="text-emerald-400 tabular-nums">{load.net_weight}T</strong>
                    </div>
                  </div>

                  {/* RFID & Gate Status */}
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-400">
                      RFID: <strong className="text-slate-200">{load.rfid_tag}</strong>
                    </span>
                    <span className={`font-bold ${isBottlenecked ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {isBottlenecked ? '48,500ms TIMEOUT!' : `${vehicle?.rfid_latency_ms || load.rfid_latency_ms}ms OK`}
                    </span>
                  </div>

                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Current Bay:</span>
                    <strong className="text-amber-400">{load.gate_status}</strong>
                  </div>

                  {load.qr_bypass_token && (
                    <div className="p-2 rounded bg-emerald-950/30 border border-emerald-500/40 text-emerald-300 text-[11px] flex items-center space-x-1.5">
                      <QrCode className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                      <span className="truncate">QR Pass Issued: {load.qr_bypass_token}</span>
                    </div>
                  )}
                </div>

                {/* Action Controls */}
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  {isBottlenecked ? (
                    <button
                      type="button"
                      disabled={!canOperateYard}
                      onClick={() => onResolveBottleneck(load.vehicle_id)}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-2 rounded flex items-center justify-center space-x-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Issue Emergency QR Bypass Pass</span>
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      {nextStage ? (
                        <button
                          type="button"
                          disabled={!canOperateYard}
                          onClick={() => onAdvanceTruck(load.load_id, nextStage)}
                          className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-2 rounded flex items-center justify-center space-x-1 transition cursor-pointer disabled:opacity-50"
                        >
                          <span>Advance ➔ {nextStage.replace('WEIGHBRIDGE_', 'WB_')}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <div className="flex-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-xs py-2 rounded flex items-center justify-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Dispatched (Gate Out)</span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={!canOperateYard}
                        onClick={() => onSimulateBottleneck(load.vehicle_id)}
                        className="px-2.5 py-2 rounded bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-700/50 text-[11px] flex items-center space-x-1 transition cursor-pointer disabled:opacity-50"
                        title="Simulate >40s UHF RFID reader choke at weighbridge"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        <span>Choke</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
