import React, { useState } from 'react';
import { ShipmentLoad, SalesOrder, TransporterFleet, Customer, Material, UserRole } from '../types/index.ts';
import { ComplianceModal } from './ComplianceModal.tsx';
import { 
  Layers, 
  Truck, 
  FileCheck, 
  Scale, 
  ShieldCheck, 
  QrCode, 
  Radio, 
  CheckCircle2,
  Eye
} from 'lucide-react';

interface TMSPortalProps {
  loads: ShipmentLoad[];
  orders: SalesOrder[];
  fleet: TransporterFleet[];
  customers: Customer[];
  materials: Material[];
  currentRole?: UserRole;
}

export const TMSPortal: React.FC<TMSPortalProps> = ({
  loads,
  orders,
  fleet,
  customers,
  materials,
  currentRole = 'PLANT_ADMIN'
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string>('ALL');
  const [selectedLoadForDocs, setSelectedLoadForDocs] = useState<ShipmentLoad | null>(null);

  const filteredLoads = selectedOrderId === 'ALL'
    ? loads
    : loads.filter(l => l.order_id === selectedOrderId);

  const totalDispatchedTonnes = filteredLoads.reduce((acc, l) => acc + l.allocated_tonnes, 0);

  return (
    <div className="p-6 max-w-[1700px] mx-auto space-y-5">
      
      {/* Top Summary Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-100 font-mono">
                Blue Yonder TMS — Dynamic Order Splitting &amp; Statutory Compliance (2025)
              </h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                Role: {currentRole}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Autonomous fracturing of bulk Sales Orders into 20T / 40T / 50T road bulkers with 64-char SHA-256 IRN &amp; 12-digit NIC E-Way Bills
            </p>
          </div>
        </div>

        {/* Metrics & Order Filter */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <div className="bg-slate-950 px-3 py-2 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Active Fractured Loads</span>
            <strong className="text-slate-100 text-sm tabular-nums">{filteredLoads.length} Bulkers</strong>
          </div>

          <div className="bg-slate-950 px-3 py-2 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Allocated Payload</span>
            <strong className="text-amber-400 text-sm tabular-nums">{totalDispatchedTonnes.toLocaleString()} MT</strong>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Filter by Parent Sales Order:</label>
            <select
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="bg-slate-950 text-slate-100 text-xs rounded px-3 py-2 border border-slate-700 focus:outline-none focus:border-amber-500 font-mono"
            >
              <option value="ALL">All Sales Orders ({loads.length} Loads)</option>
              {orders.map(o => (
                <option key={o.id} value={o.id}>
                  {o.order_code} — {o.quantity_tonnes}T {o.material_name} ({o.customer_name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Fractured Loads Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
          <span className="font-bold text-slate-100 uppercase">
            Fractured Shipment Load Manifests (2025)
          </span>
          <span className="text-slate-400">
            Click &quot;Compliance Docs&quot; on any load to inspect Tax Invoice, IRN, E-Way Bill &amp; Gate Pass
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-[11px] uppercase">
                <th className="py-3 px-4">Load ID</th>
                <th className="py-3 px-4">Parent Order</th>
                <th className="py-3 px-4">Vehicle &amp; Carrier</th>
                <th className="py-3 px-4">Payload</th>
                <th className="py-3 px-4">UHF RFID / Latency</th>
                <th className="py-3 px-4">Weighbridge (T/G/N)</th>
                <th className="py-3 px-4">Gate Stage</th>
                <th className="py-3 px-4">IRN &amp; E-Way Bill</th>
                <th className="py-3 px-4 text-right">Statutory Docs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredLoads.map((load) => {
                const parentOrder = orders.find(o => o.id === load.order_id);

                return (
                  <tr key={load.load_id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-bold text-amber-400 whitespace-nowrap">
                      {load.load_id}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-slate-200 font-semibold block">{parentOrder?.order_code || load.order_id}</span>
                      <span className="text-[10px] text-slate-400">{parentOrder?.sales_area_composite || '1100-10-01'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1.5">
                        <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-slate-100 font-bold">{load.vehicle_no}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[180px]">
                        {load.transporter_name}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-100 font-bold tabular-nums">
                        {load.allocated_tonnes} MT
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        <Radio className="w-3 h-3 text-emerald-400" />
                        <span className="text-slate-200 text-[11px]">{load.rfid_tag}</span>
                      </div>
                      {load.qr_bypass_token ? (
                        <span className="text-[10px] text-amber-400 flex items-center space-x-1 mt-0.5">
                          <QrCode className="w-3 h-3" />
                          <span>QR Bypass Active</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 block">
                          Latency: {load.rfid_latency_ms}ms
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[11px] tabular-nums">
                      <div className="text-slate-300">
                        Tare: <strong className="text-slate-100">{load.tare_weight}T</strong> · Gross: <strong className="text-slate-100">{load.gross_weight}T</strong>
                      </div>
                      <div className="text-emerald-400 font-bold">
                        Net: {load.net_weight} MT
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {load.gate_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[11px]">
                      <div className="text-slate-300" title={load.irn_hash}>
                        IRN: <span className="text-slate-100">{load.irn_hash.slice(0, 12)}...</span>
                      </div>
                      <div className="text-amber-400">
                        EWB: {load.eway_bill_no}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedLoadForDocs(load)}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded text-xs inline-flex items-center space-x-1.5 transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Compliance Docs</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compliance Document Modal */}
      {selectedLoadForDocs && (
        <ComplianceModal
          load={selectedLoadForDocs}
          order={orders.find(o => o.id === selectedLoadForDocs.order_id)}
          customer={customers.find(c => c.id === orders.find(o => o.id === selectedLoadForDocs.order_id)?.customer_id)}
          material={materials.find(m => m.id === orders.find(o => o.id === selectedLoadForDocs.order_id)?.material_id)}
          onClose={() => setSelectedLoadForDocs(null)}
        />
      )}
    </div>
  );
};
