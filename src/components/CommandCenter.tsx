import React, { useState } from 'react';
import { 
  Customer, 
  Material, 
  SalesOrder, 
  AgentAuditLog, 
  AgentName,
  UserRole,
  User
} from '../types/index.ts';
import { AgentGraph } from './AgentGraph.tsx';
import { AgentTerminal } from './AgentTerminal.tsx';
import { InventoryGauges } from './InventoryGauges.tsx';
import { 
  ShoppingCart, 
  ArrowRight, 
  ShieldCheck,
  Truck,
  FileText,
  Zap,
  BookOpen,
  KeyRound,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface CommandCenterProps {
  customers: Customer[];
  materials: Material[];
  orders: SalesOrder[];
  auditLogs: AgentAuditLog[];
  activeAgent: AgentName | null;
  agentStates: Record<AgentName, 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR'>;
  currentTool: string | null;
  onSubmitOrder: (params: {
    customerId: string;
    materialId: string;
    quantityTonnes: number;
    salesOrgCode?: string;
    distChannelCode?: string;
    divisionCode?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
  onClearLogs?: () => void;
  currentRole: UserRole;
  currentUser: User | null;
  onRoleChange: (role: UserRole) => void;
  onNavigateToTab: (tab: 'command' | 'tms' | 'yard' | 'ledger' | 'guide') => void;
  onOpenGuideDrawer: () => void;
  onOpenAuthModal: () => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  customers,
  materials,
  orders,
  auditLogs,
  activeAgent,
  agentStates,
  currentTool,
  onSubmitOrder,
  isSubmitting,
  onClearLogs,
  currentRole,
  currentUser,
  onRoleChange,
  onNavigateToTab,
  onOpenGuideDrawer,
  onOpenAuthModal
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || 'CUST-001');
  const [selectedMaterialId, setSelectedMaterialId] = useState(materials[1]?.id || materials[0]?.id || 'MAT-FG-02');
  const [quantity, setQuantity] = useState<number>(1000);

  // Sales Area selections
  const [salesOrg, setSalesOrg] = useState('1100'); // Default 1100 East
  const [distChannel, setDistChannel] = useState('10'); // Dealer
  const [division, setDivision] = useState('01'); // Cement

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];
  const selectedMaterial = materials.find(m => m.id === selectedMaterialId) || materials[0];

  const compositeSalesArea = `${salesOrg}-${distChannel}-${division}`;
  const totalOrderValue = (quantity || 0) * (selectedMaterial?.unit_price || 0);

  // Estimated split: How many 40T bulkers would this be?
  const estimatedBulkers = Math.ceil((quantity || 0) / 40);
  const currentSiloStock = selectedMaterial?.current_stock_tonnes || 0;
  const isDeficit = quantity > currentSiloStock;
  const deficitAmount = Math.max(0, quantity - currentSiloStock);

  const handleApplyPreset = (qty: number, matCode: string, custCategory?: string, org = '1100', channel = '10', div = '01') => {
    setQuantity(qty);
    const targetMat = materials.find(m => m.code === matCode);
    if (targetMat) setSelectedMaterialId(targetMat.id);
    if (custCategory) {
      const targetCust = customers.find(c => c.category === custCategory);
      if (targetCust) setSelectedCustomerId(targetCust.id);
    }
    setSalesOrg(org);
    setDistChannel(channel);
    setDivision(div);
  };

  const handleExecute = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const custId = selectedCustomer?.id || customers[0]?.id;
    const matId = selectedMaterial?.id || materials[0]?.id;
    if (!custId || !matId || quantity <= 0) return;

    await onSubmitOrder({
      customerId: custId,
      materialId: matId,
      quantityTonnes: Number(quantity),
      salesOrgCode: salesOrg,
      distChannelCode: distChannel,
      divisionCode: division
    });
  };

  const canCreateCommercialOrder = currentRole === 'PLANT_ADMIN' || currentRole === 'DO_OFFICER';

  return (
    <div className="p-6 max-w-[1700px] mx-auto space-y-5">
      
      {/* Role-Adaptive Executive Status & Quick-Action Strip */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded border ${
            currentRole === 'PLANT_ADMIN'
              ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
              : currentRole === 'DO_OFFICER'
              ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
              : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
          }`}>
            {currentRole === 'PLANT_ADMIN' ? (
              <ShieldCheck className="w-4 h-4" />
            ) : currentRole === 'DO_OFFICER' ? (
              <FileText className="w-4 h-4" />
            ) : (
              <Truck className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="font-bold text-slate-100">
                Active Workspace Role:
              </span>
              <span className={`px-2 py-0.5 rounded font-bold border ${
                currentRole === 'PLANT_ADMIN'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : currentRole === 'DO_OFFICER'
                  ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}>
                {currentRole === 'PLANT_ADMIN'
                  ? 'PLANT_ADMIN · Yash Sharma (admin@nexusflow.scm)'
                  : currentRole === 'DO_OFFICER'
                  ? 'DO_OFFICER · Rajesh Mohanty (do.officer@nexusflow.scm)'
                  : 'TRANSPORTER · Gurmeet Singh (fleet.transporter@nexusflow.scm)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {currentRole === 'PLANT_ADMIN' &&
                'Full Root Privileges: Authorized for ERP Order Initiation, PP/MM Autonomous Orchestration, ACCSYS Weighbridge Control & SQL Ledger.'}
              {currentRole === 'DO_OFFICER' &&
                'Commercial Clearance Desk: Authorized for 3-Tier Customer Credit Verification, Composite Sales Area Order Entry & TMS Load Splitting.'}
              {currentRole === 'TRANSPORTER' &&
                'Carrier Yard Mode: Authorized for Bulker Gate Progression, Weighbridge Tare/Gross Tracking & QR Bypass Resolution. (ERP Order Entry Read-Only)'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {currentRole === 'TRANSPORTER' && (
            <button
              type="button"
              onClick={() => onNavigateToTab('yard')}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Open Carrier Yard &amp; Weighbridge</span>
            </button>
          )}
          {currentRole === 'DO_OFFICER' && (
            <button
              type="button"
              onClick={() => onNavigateToTab('tms')}
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Inspect TMS Load Splitting</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            <span>Sample Login IDs &amp; Passwords</span>
          </button>
          <button
            type="button"
            onClick={onOpenGuideDrawer}
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Sample Data &amp; Architecture</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Single-Screen Control Room Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN: Single-View Direct Dispatch Console & Silo Telemetry (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleExecute}
            className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4"
          >
            {/* Card Title */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wide">
                    Direct Outbound Dispatch Console
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Single-Screen SAP SD Order Entry &amp; Multi-Agent Trigger (2025)
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-amber-400 border border-slate-800 font-bold">
                {compositeSalesArea}
              </span>
            </div>

            {/* 1-Click Simulation Presets */}
            <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wide flex items-center space-x-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span>1-Click Instant Scenarios:</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">Click to populate parameters</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyPreset(1000, 'FG-PPC', 'TRADE', '1100', '10', '01')}
                  className={`p-2 rounded border text-left transition font-mono cursor-pointer ${
                    quantity === 1000 && selectedMaterial?.code === 'FG-PPC'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-100'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                  }`}
                >
                  <strong className="block text-xs text-slate-100 font-bold">1,000T PPC Deficit</strong>
                  <span className="text-[10px] text-amber-400 block mt-0.5">SD ➔ PP ➔ MM ➔ TMS</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleApplyPreset(160, 'FG-OPC53', 'INSTITUTIONAL', '1100', '20', '01')}
                  className={`p-2 rounded border text-left transition font-mono cursor-pointer ${
                    quantity === 160 && selectedMaterial?.code === 'FG-OPC53'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-100'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                  }`}
                >
                  <strong className="block text-xs text-slate-100 font-bold">160T OPC Fast Run</strong>
                  <span className="text-[10px] text-emerald-400 block mt-0.5">Direct Silo ➔ TMS</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleApplyPreset(400, 'SFG-CLK', 'EXPORT', '1011', '30', '02')}
                  className={`p-2 rounded border text-left transition font-mono cursor-pointer ${
                    quantity === 400 && selectedMaterial?.code === 'SFG-CLK'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-100'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                  }`}
                >
                  <strong className="block text-xs text-slate-100 font-bold">400T Clinker Export</strong>
                  <span className="text-[10px] text-sky-400 block mt-0.5">Div 02 · Mongla Port</span>
                </button>
              </div>
            </div>

            {/* Customer Selection + Inline 3-Tier Breakdown */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-mono font-semibold text-slate-300">
                  1. Customer Account (3-Tier Hierarchy):
                </label>
                {selectedCustomer && (
                  <span className="font-mono text-[11px] text-emerald-400 font-bold tabular-nums">
                    Credit Available: Rs {(selectedCustomer.available_credit / 100000).toFixed(2)} Lakh
                  </span>
                )}
              </div>
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                disabled={!canCreateCommercialOrder}
                className="w-full bg-slate-950 text-slate-100 text-xs rounded p-2.5 border border-slate-700 focus:outline-none focus:border-amber-500 font-mono disabled:opacity-60"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.category}] {c.name} — Credit: Rs {(c.available_credit / 100000).toFixed(1)}L
                  </option>
                ))}
              </select>

              {selectedCustomer && (
                <div className="bg-slate-950 rounded p-2.5 border border-slate-800 text-[11px] font-mono space-y-1">
                  <div className="truncate">
                    <span className="text-slate-400">Tier 1 (Sold-To):</span>{' '}
                    <span className="text-slate-200">{selectedCustomer.tier1_sold_to}</span>
                  </div>
                  <div className="truncate">
                    <span className="text-slate-400">Tier 2 (Ship-To):</span>{' '}
                    <span className="text-slate-200">{selectedCustomer.tier2_ship_to}</span>
                  </div>
                  <div className="truncate">
                    <span className="text-slate-400">Tier 3 (Unloading):</span>{' '}
                    <span className="text-amber-400 font-semibold">{selectedCustomer.tier3_unloading_point}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Material & Quantity Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label className="text-xs font-mono font-semibold text-slate-300 block mb-1">
                  2. Cement / Clinker Material:
                </label>
                <select
                  value={selectedMaterial?.id || ''}
                  onChange={(e) => {
                    setSelectedMaterialId(e.target.value);
                    const m = materials.find(x => x.id === e.target.value);
                    if (m?.category === 'SFG' && m.code === 'SFG-CLK') {
                      setDivision('02');
                    } else {
                      setDivision('01');
                    }
                  }}
                  disabled={!canCreateCommercialOrder}
                  className="w-full bg-slate-950 text-slate-100 text-xs rounded p-2.5 border border-slate-700 focus:outline-none focus:border-amber-500 font-mono disabled:opacity-60"
                >
                  {materials.filter(m => m.category === 'FG' || m.category === 'SFG').map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.current_stock_tonnes} MT in Silo)
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label className="text-xs font-mono font-semibold text-slate-300 block mb-1">
                  3. Quantity (MT):
                </label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  disabled={!canCreateCommercialOrder}
                  className="w-full bg-slate-950 text-amber-400 text-xs rounded p-2.5 border border-slate-700 focus:outline-none focus:border-amber-500 font-mono font-bold tabular-nums disabled:opacity-60"
                />
              </div>
            </div>

            {/* Compact Composite Sales Area Row */}
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Sales Org</label>
                <select
                  value={salesOrg}
                  onChange={(e) => setSalesOrg(e.target.value)}
                  disabled={!canCreateCommercialOrder}
                  className="w-full bg-slate-950 text-slate-200 rounded p-2 border border-slate-800 text-[11px]"
                >
                  <option value="1100">1100 - East</option>
                  <option value="1000">1000 - North</option>
                  <option value="1001">1001 - South</option>
                  <option value="1010">1010 - West</option>
                  <option value="1011">1011 - Export</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Dist. Channel</label>
                <select
                  value={distChannel}
                  onChange={(e) => setDistChannel(e.target.value)}
                  disabled={!canCreateCommercialOrder}
                  className="w-full bg-slate-950 text-slate-200 rounded p-2 border border-slate-800 text-[11px]"
                >
                  <option value="10">10 - Trade</option>
                  <option value="20">20 - Institutional</option>
                  <option value="30">30 - Export</option>
                  <option value="40">40 - Tolling</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Division</label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  disabled={!canCreateCommercialOrder}
                  className="w-full bg-slate-950 text-slate-200 rounded p-2 border border-slate-800 text-[11px]"
                >
                  <option value="01">01 - Cement</option>
                  <option value="02">02 - Clinker</option>
                  <option value="03">03 - Scrap</option>
                </select>
              </div>
            </div>

            {/* Live Pre-Flight Silo & Fleet Partition Summary */}
            <div className={`p-3 rounded border text-xs font-mono space-y-1.5 ${
              isDeficit
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center space-x-1.5">
                  {isDeficit ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-amber-300">Silo Deficit ({deficitAmount} MT) ➔ Triggers PP + MM + TMS</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Silo Stock Sufficient ({currentSiloStock} MT) ➔ Direct TMS Split</span>
                    </>
                  )}
                </span>
                <span className="text-slate-200 font-bold tabular-nums">
                  ~{estimatedBulkers} Bulkers
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-slate-800/80">
                <span>Order Value: <strong className="text-white">Rs {totalOrderValue.toLocaleString('en-IN')}</strong></span>
                <span>Silo Available: <strong className="text-white">{currentSiloStock} MT</strong></span>
              </div>
            </div>

            {/* Primary Action Button (Role-Aware) */}
            {canCreateCommercialOrder ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-bold py-3 rounded flex items-center justify-center space-x-2 transition shadow-md disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full" />
                    <span>Orchestrating Autonomous Multi-Agent Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Execute Autonomous Dispatch Pipeline ({quantity} MT)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <div className="p-3 rounded bg-slate-950 border border-slate-800 text-xs font-mono space-y-2">
                <p className="text-slate-300 text-[11px]">
                  Current role <strong className="text-emerald-400">[TRANSPORTER]</strong> is tailored for Yard &amp; Weighbridge operations. Commercial SAP SD Order Entry requires <strong>PLANT_ADMIN</strong> or <strong>DO_OFFICER</strong>.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onRoleChange('PLANT_ADMIN')}
                    className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded transition cursor-pointer"
                  >
                    Switch to Plant Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('yard')}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold py-2 rounded transition cursor-pointer"
                  >
                    Go to ACCSYS Yard
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Plant Silo & Raw Material Telemetry */}
          <InventoryGauges materials={materials} />
        </div>

        {/* RIGHT COLUMN: Multi-Agent State Machine, Live Terminal & Active Orders (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <AgentGraph 
            activeAgent={activeAgent} 
            agentStates={agentStates} 
            currentTool={currentTool} 
          />

          <AgentTerminal 
            logs={auditLogs} 
            onClearLogs={onClearLogs} 
          />

          {/* Active Dispatch Pipeline Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-100 uppercase font-mono">
                  Active Outbound Orders ({orders.length})
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-[11px] text-amber-400 font-mono">2025 Dispatch Ledger</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('tms')}
                className="text-[11px] font-mono text-amber-400 hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <span>View Fractured Bulker Loads</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-slate-950 p-3 rounded border border-slate-800 hover:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs transition"
                >
                  <div>
                    <div className="flex items-center space-x-2 font-mono">
                      <span className="font-bold text-slate-100">{ord.order_code}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-amber-400 text-[11px] bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/30">
                        {ord.sales_area_composite}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-emerald-400 font-bold text-[11px]">
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1">
                      <strong className="text-white font-mono">{ord.quantity_tonnes} MT</strong> {ord.material_name} — {ord.customer_name}
                    </p>
                  </div>

                  <div className="text-right font-mono text-xs">
                    <div className="text-slate-300">
                      Step: <strong className="text-amber-400">{ord.lifecycle_step}</strong>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {ord.loads_count ? `${ord.loads_count} Bulkers Allocated (2025)` : 'Awaiting Split'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
