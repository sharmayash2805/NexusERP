import React, { useState } from 'react';
import { PurchaseOrder, ProductionJob, DamageClaim, UserRole } from '../types/index.ts';
import { 
  FileText, 
  PackageCheck, 
  Factory, 
  Coins, 
  Terminal, 
  Play, 
  Database
} from 'lucide-react';

interface SAPLedgerProps {
  purchaseOrders: PurchaseOrder[];
  productionJobs: ProductionJob[];
  damageClaims: DamageClaim[];
  onExecuteSQL: (sql: string) => Promise<any>;
  currentRole?: UserRole;
}

export const SAPLedger: React.FC<SAPLedgerProps> = ({
  purchaseOrders,
  productionJobs,
  damageClaims,
  onExecuteSQL,
  currentRole = 'PLANT_ADMIN'
}) => {
  const [subTab, setSubTab] = useState<'mm' | 'pp' | 'fico' | 'sql'>('mm');
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT id, order_code, customer_name, material_name, quantity_tonnes, sales_area_composite, status FROM sales_orders');
  const [sqlResult, setSqlResult] = useState<any>(null);
  const [isRunningSQL, setIsRunningSQL] = useState(false);

  const handleRunQuery = async (customQuery?: string) => {
    const q = customQuery || sqlQuery;
    if (customQuery) setSqlQuery(customQuery);
    setIsRunningSQL(true);
    try {
      const res = await onExecuteSQL(q);
      setSqlResult(res);
    } catch (err: any) {
      setSqlResult({ error: err.message });
    } finally {
      setIsRunningSQL(false);
    }
  };

  return (
    <div className="p-6 max-w-[1700px] mx-auto space-y-5">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-100 font-mono">
                Cross-Module Enterprise Ledger — SAP MM · PP · FICO &amp; SQL Inspector (2025)
              </h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                Role: {currentRole}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time synchronization of Raw Material POs, Stoichiometric Mill Grinding Jobs, FICO Transit Damage Claims, and Relational Query Console
            </p>
          </div>
        </div>

        {/* Sub-Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded border border-slate-800 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSubTab('mm')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              subTab === 'mm'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>SAP MM POs ({purchaseOrders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('pp')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              subTab === 'pp'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Factory className="w-3.5 h-3.5" />
            <span>SAP PP Mill Batches ({productionJobs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('fico')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              subTab === 'fico'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>FICO Damage Claims ({damageClaims.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('sql')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              subTab === 'sql'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>SQL Query Console</span>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: SAP MM PURCHASE ORDERS */}
      {subTab === 'mm' && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 text-xs font-mono font-bold text-slate-100 uppercase">
            SAP MM — Autonomous Raw Material Replenishment Purchase Orders (2025)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-[11px] uppercase">
                  <th className="py-3 px-4">PO Number</th>
                  <th className="py-3 px-4">Vendor Name</th>
                  <th className="py-3 px-4">Raw Material</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Total Cost (INR)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-amber-400">{po.po_number}</td>
                    <td className="py-3 px-4 text-slate-200">{po.vendor_name}</td>
                    <td className="py-3 px-4 text-slate-200">{po.raw_material_name}</td>
                    <td className="py-3 px-4 font-bold text-slate-100 tabular-nums">{po.quantity_tonnes.toLocaleString()} MT</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold tabular-nums">Rs {po.total_cost.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">2025 · {new Date(po.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 2: SAP PP PRODUCTION JOBS */}
      {subTab === 'pp' && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 text-xs font-mono font-bold text-slate-100 uppercase">
            SAP PP — Grinding Mill &amp; Rotary Kiln Stoichiometric Batches (2025)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-[11px] uppercase">
                  <th className="py-3 px-4">Batch ID</th>
                  <th className="py-3 px-4">Parent Order</th>
                  <th className="py-3 px-4">Target Material</th>
                  <th className="py-3 px-4">Batch Output</th>
                  <th className="py-3 px-4">Stoichiometric Recipe Applied</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {productionJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-amber-400">{job.id}</td>
                    <td className="py-3 px-4 text-slate-300">{job.order_id}</td>
                    <td className="py-3 px-4 text-slate-100 font-semibold">{job.fg_material_name}</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 tabular-nums">{job.target_quantity_tonnes.toLocaleString()} MT</td>
                    <td className="py-3 px-4 text-slate-300 text-[11px]">
                      Clinker: {job.clinker_required}T · Limestone: {job.raw_materials_json.limestone_tonnes}T · Gypsum: {job.raw_materials_json.gypsum_tonnes}T · Fly Ash: {job.raw_materials_json.fly_ash_tonnes}T
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: FICO TRANSIT DAMAGE CLAIMS */}
      {subTab === 'fico' && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 text-xs font-mono font-bold text-slate-100 uppercase">
            SAP FICO — Transporter Transit Damage Recovery &amp; Freight Debit Ledger (2025)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-[11px] uppercase">
                  <th className="py-3 px-4">Claim ID</th>
                  <th className="py-3 px-4">Load ID</th>
                  <th className="py-3 px-4">Carrier Account (Sold-To Debit)</th>
                  <th className="py-3 px-4">Damaged Qty</th>
                  <th className="py-3 px-4">Incident Type</th>
                  <th className="py-3 px-4">Debit Amount</th>
                  <th className="py-3 px-4">Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {damageClaims.map((dc) => (
                  <tr key={dc.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-rose-400">{dc.claim_number}</td>
                    <td className="py-3 px-4 text-amber-400">{dc.load_id}</td>
                    <td className="py-3 px-4 text-slate-100 font-semibold">{dc.transporter_name} ({dc.vehicle_no})</td>
                    <td className="py-3 px-4 text-slate-200 tabular-nums">{dc.damaged_tonnes} MT</td>
                    <td className="py-3 px-4 text-slate-300 text-[11px]">{dc.damage_type}</td>
                    <td className="py-3 px-4 font-bold text-rose-400 tabular-nums">Rs {dc.recovery_amount_inr.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30 text-[10px] font-bold">
                        {dc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 4: INTERACTIVE SQL CONSOLE */}
      {subTab === 'sql' && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-100 uppercase">
              Interactive In-Memory SQLite / JSON State Query Console
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleRunQuery('SELECT * FROM users')}
                className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-amber-400 border border-slate-800 cursor-pointer"
              >
                SELECT * FROM users
              </button>
              <button
                type="button"
                onClick={() => handleRunQuery('SELECT * FROM customers')}
                className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
              >
                SELECT * FROM customers
              </button>
              <button
                type="button"
                onClick={() => handleRunQuery('SELECT * FROM materials')}
                className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
              >
                SELECT * FROM materials
              </button>
              <button
                type="button"
                onClick={() => handleRunQuery('SELECT * FROM shipments_loads')}
                className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
              >
                SELECT * FROM shipments_loads
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              className="flex-1 bg-slate-950 text-amber-400 p-2.5 rounded border border-slate-700 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => handleRunQuery()}
              disabled={isRunningSQL}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded flex items-center space-x-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Execute SQL</span>
            </button>
          </div>

          {sqlResult && (
            <div className="bg-slate-950 border border-slate-800 rounded p-3.5 max-h-96 overflow-auto text-[11px] text-slate-200">
              <pre>{JSON.stringify(sqlResult, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
