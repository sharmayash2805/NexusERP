import React, { useState, useEffect } from 'react';
import { 
  X, 
  BookOpen, 
  Cpu, 
  Calculator, 
  Workflow, 
  Radio, 
  Database, 
  Lightbulb, 
  ArrowRight,
  KeyRound,
  UserCheck,
  CheckCircle2
} from 'lucide-react';
import { UserRole } from '../types/index.ts';
import { apiUrl, API_BASE_URL } from '../config/api.ts';

interface TopGuideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: 'command' | 'tms' | 'yard' | 'ledger' | 'guide') => void;
  currentRole?: UserRole;
  onRoleChange?: (role: UserRole) => void;
  onOpenAuthModal?: () => void;
}

export const TopGuideDrawer: React.FC<TopGuideDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToTab,
  currentRole,
  onRoleChange,
  onOpenAuthModal
}) => {
  const [activeTab, setActiveTab] = useState<'user_guide' | 'sample_data' | 'upgradations' | 'agents' | 'bom' | 'lifecycle' | 'cloud_deploy'>('user_guide');
  const [inductionInfo, setInductionInfo] = useState<any>(null);

  // Stoichiometric BOM Calculator state
  const [targetTonnage, setTargetTonnage] = useState<number>(1000);
  const [targetGrade, setTargetGrade] = useState<'OPC53' | 'PPC' | 'SPECIALTY'>('PPC');

  useEffect(() => {
    fetch(apiUrl('/api/sample-data-induction'))
      .then(res => res.json())
      .then(data => setInductionInfo(data))
      .catch(() => {});
  }, []);

  if (!isOpen) return null;

  // Calculate stoichiometric requirements
  const clinkerRatio = targetGrade === 'OPC53' ? 0.80 : targetGrade === 'PPC' ? 0.65 : 0.75;
  const gypsumRatio = 0.05;
  const flyAshRatio = targetGrade === 'PPC' ? 0.30 : 0.0;
  const additivesRatio = targetGrade === 'OPC53' ? 0.15 : targetGrade === 'SPECIALTY' ? 0.20 : 0.0;

  const clinkerNeeded = Math.round(targetTonnage * clinkerRatio);
  const limestoneNeeded = Math.round(clinkerNeeded * 1.4); // 1.4T limestone per 1T clinker
  const gypsumNeeded = Math.round(targetTonnage * gypsumRatio);
  const flyAshNeeded = Math.round(targetTonnage * flyAshRatio);
  const additivesNeeded = Math.round(targetTonnage * additivesRatio);

  return (
    <div className="border-b border-slate-800 bg-slate-900/98 text-slate-100 shadow-2xl z-30 relative">
      <div className="max-w-[1700px] mx-auto p-5">
        
        {/* Drawer Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold text-slate-100 font-mono">
                  NexusFlow SCM: Interactive Architecture, User Guide &amp; Sample Data Induction (2025)
                </h2>
                <span className="text-slate-600">·</span>
                <span className="text-xs text-amber-400 font-mono">
                  By <strong>Yash Sharma</strong>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Operational Reference: Dalmia Cement Bharat Limited (DCBL), Rajgangpur Cement Works, Sundergarh, Odisha
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {onNavigateToTab && (
              <button
                type="button"
                onClick={() => {
                  onNavigateToTab('guide');
                  onClose();
                }}
                className="text-xs font-mono text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1 rounded border border-amber-500/30 transition cursor-pointer"
              >
                Open Full-Screen Blueprint View
              </button>
            )}
            <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
              Timestamp: <strong className="text-slate-200">2025</strong>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-slate-800 transition cursor-pointer"
              title="Close Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-3 mb-4 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveTab('user_guide')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'user_guide'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>1. User Guide &amp; Sample Login IDs</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sample_data')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'sample_data'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>2. Sample Data Induction Details</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upgradations')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'upgradations'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>3. DCBL Internship Upgradations</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('agents')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'agents'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>4. Multi-Agent Architecture</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bom')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'bom'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>5. Stoichiometric Calculator</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('lifecycle')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'lifecycle'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>6. 15-Step Lifecycle &amp; ACCSYS RFID</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cloud_deploy')}
            className={`px-3 py-1.5 rounded flex items-center space-x-1.5 transition cursor-pointer ${
              activeTab === 'cloud_deploy'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>7. Vercel + Render Hosting</span>
          </button>
        </div>

        {/* Tab Content Viewport */}
        <div className="max-h-[420px] overflow-y-auto pr-2 text-xs">
          
          {/* TAB 1: USER GUIDE & SAMPLE LOGIN CREDENTIALS */}
          {activeTab === 'user_guide' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Step-by-Step User Operations Guide */}
              <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-amber-400 font-mono uppercase">
                    Quick-Start Evaluator User Guide (4 Core Workflows)
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">Zero-Configuration Ready</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <strong className="text-slate-100">Step 1: Trigger Dispatch Order</strong>
                      <span className="text-[10px] text-amber-400">Tab 1</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      In <strong>Command Center</strong>, click any 1-Click Scenario (e.g., <em>1,000T PPC Deficit</em>) and click <strong>Execute Autonomous Dispatch Pipeline</strong>. Watch SD ➔ PP ➔ MM ➔ TMS agents execute live.
                    </p>
                  </div>

                  <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <strong className="text-slate-100">Step 2: Inspect Order Splitting</strong>
                      <span className="text-[10px] text-amber-400">Tab 2</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Open <strong>TMS Order Splitting</strong> to see how bulk tonnage is fractured into 40T/50T bulkers. Click <strong>Compliance Docs</strong> on any load to inspect the 2025 GST Tax Invoice (64-char IRN) &amp; E-Way Bill.
                    </p>
                  </div>

                  <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <strong className="text-slate-100">Step 3: ACCSYS RFID &amp; Weighbridge</strong>
                      <span className="text-[10px] text-amber-400">Tab 3</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      In <strong>ACCSYS Yard &amp; WB</strong>, advance bulkers across Tare (WB-01), Silo Loading, and Gross (WB-02). Click <strong>Simulate &gt;40s RFID Choke</strong> then <strong>Issue QR Bypass</strong> to test gate recovery.
                    </p>
                  </div>

                  <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <strong className="text-slate-100">Step 4: Ledger &amp; Role Switching</strong>
                      <span className="text-[10px] text-amber-400">Tab 4</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Open <strong>Enterprise Ledger</strong> to inspect MM Purchase Orders, PP Mill Jobs, FICO Transit Damage Claims, and run live SQL queries. Switch roles anytime in the top right!
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Sample Login IDs & Admin Credentials */}
              <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded p-4 space-y-3 font-mono">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-amber-400 uppercase">
                    Induced Login Types &amp; Admin Credentials
                  </span>
                  {onOpenAuthModal && (
                    <button
                      type="button"
                      onClick={onOpenAuthModal}
                      className="text-[11px] bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded cursor-pointer"
                    >
                      Open Login Modal
                    </button>
                  )}
                </div>

                <div className="space-y-2 text-[11px]">
                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-amber-400 font-bold">[PLANT_ADMIN]</span>
                        <span className="text-slate-200 font-semibold">Yash Sharma (Admin)</span>
                      </div>
                      <div className="text-slate-400 mt-0.5">
                        ID: <strong className="text-white">admin</strong> or <strong className="text-white">admin@nexusflow.scm</strong> · Pwd: <strong className="text-amber-300">Admin@2025</strong>
                      </div>
                    </div>
                    {onRoleChange && (
                      <button
                        type="button"
                        onClick={() => onRoleChange('PLANT_ADMIN')}
                        className={`px-2.5 py-1 rounded font-bold cursor-pointer shrink-0 ${
                          currentRole === 'PLANT_ADMIN'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {currentRole === 'PLANT_ADMIN' ? 'Active' : 'Activate'}
                      </button>
                    )}
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sky-400 font-bold">[DO_OFFICER]</span>
                        <span className="text-slate-200 font-semibold">Rajesh Mohanty</span>
                      </div>
                      <div className="text-slate-400 mt-0.5">
                        ID: <strong className="text-white">do_officer</strong> or <strong className="text-white">do.officer@nexusflow.scm</strong> · Pwd: <strong className="text-amber-300">Officer@2025</strong>
                      </div>
                    </div>
                    {onRoleChange && (
                      <button
                        type="button"
                        onClick={() => onRoleChange('DO_OFFICER')}
                        className={`px-2.5 py-1 rounded font-bold cursor-pointer shrink-0 ${
                          currentRole === 'DO_OFFICER'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {currentRole === 'DO_OFFICER' ? 'Active' : 'Activate'}
                      </button>
                    )}
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-emerald-400 font-bold">[TRANSPORTER]</span>
                        <span className="text-slate-200 font-semibold">Gurmeet Singh</span>
                      </div>
                      <div className="text-slate-400 mt-0.5">
                        ID: <strong className="text-white">transporter</strong> or <strong className="text-white">fleet.transporter@nexusflow.scm</strong> · Pwd: <strong className="text-amber-300">Fleet@2025</strong>
                      </div>
                    </div>
                    {onRoleChange && (
                      <button
                        type="button"
                        onClick={() => onRoleChange('TRANSPORTER')}
                        className={`px-2.5 py-1 rounded font-bold cursor-pointer shrink-0 ${
                          currentRole === 'TRANSPORTER'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {currentRole === 'TRANSPORTER' ? 'Active' : 'Activate'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EXPLICIT SAMPLE DATA INDUCTION DETAILS */}
          {activeTab === 'sample_data' && (
            <div className="space-y-3">
              <div className="bg-slate-950 p-3.5 rounded border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-amber-400 font-mono text-xs uppercase block">
                    Explicit Sample Data Induction Methodology (Deterministic Seed — 2025)
                  </span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Induced automatically via <code className="text-amber-300">src/server/db.ts</code> into persistent local state (<code className="text-amber-300">data/nexus_db.json</code>) and exposed via <code className="text-amber-300">GET /api/sample-data-induction</code>.
                  </p>
                </div>
                <span className="font-mono text-[11px] bg-slate-900 border border-slate-800 px-2.5 py-1 rounded text-emerald-400">
                  {inductionInfo ? `Status: Active (${inductionInfo.timestamp_year})` : 'Status: Seeded (2025)'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1">
                  <span className="font-bold text-amber-400 font-mono block">1. Authenticated Role Personas (3 Users)</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Pre-seeded in <code className="text-slate-200">INITIAL_USERS</code> with distinct RBAC privileges: <strong>Plant Admin</strong> (Yash Sharma), <strong>DO Officer</strong> (Rajesh Mohanty), and <strong>Fleet Transporter</strong> (Gurmeet Singh).
                  </p>
                </div>

                <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1">
                  <span className="font-bold text-amber-400 font-mono block">2. 3-Tier Customer Master (5 Accounts)</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Induced in <code className="text-slate-200">INITIAL_CUSTOMERS</code> enforcing SAP SD 3-Tier hierarchy: <strong>Tier 1 Sold-To Party</strong>, <strong>Tier 2 Ship-To Site</strong>, and <strong>Tier 3 Unloading Point</strong> with live INR credit limits.
                  </p>
                </div>

                <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1">
                  <span className="font-bold text-amber-400 font-mono block">3. Stoichiometric Materials (7 Silos/Bays)</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Induced in <code className="text-slate-200">INITIAL_MATERIALS</code>: Finished Goods (OPC 53, PPC, Specialty Slag), Semi-Finished Rotary Kiln Clinker (1.4× Limestone factor), and Raw Materials (Limestone, Fly Ash, Gypsum).
                  </p>
                </div>

                <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1">
                  <span className="font-bold text-amber-400 font-mono block">4. UHF RFID Bulker Fleet (10 Vehicles)</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Induced in <code className="text-slate-200">INITIAL_FLEET</code> across Kalinga Logistics, Utkal Heavy Haulers, and Mahanadi Freightlines with 20T/40T/50T capacities and fixed UHF tags (<code className="text-slate-200">RFID-DCBL-8801..8810</code>).
                  </p>
                </div>

                <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1">
                  <span className="font-bold text-amber-400 font-mono block">5. Fractured Loads &amp; Statutory Docs</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Induced in <code className="text-slate-200">INITIAL_SHIPMENT_LOADS</code> with 2025 Load IDs, Tare/Gross weighments, 64-character SHA-256 GST IRN hashes, and 12-digit NIC E-Way Bills.
                  </p>
                </div>

                <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1">
                  <span className="font-bold text-amber-400 font-mono block">6. Cross-Module ERP Ledger Records</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Pre-populated with SAP MM Vendor Purchase Orders, PP Mill Grinding Batches, Agent Reasoning Audit Logs, and FICO Carrier Transit Damage Claims.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EVALUATED DCBL UPGRADATIONS */}
          {activeTab === 'upgradations' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400 font-mono text-xs">
                    1. Automated Rail Rake Siding &amp; FOIS Integration
                  </span>
                  <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                    High ROI
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Direct bidirectional bridge between Blue Yonder TMS and Indian Railways FOIS using optical wagon RFID scanners at the Rajgangpur private rail siding, cutting rake turnaround time by 3.5 hours.
                </p>
              </div>

              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400 font-mono text-xs">
                    2. Rotary Kiln AFR &amp; Specific Heat Telemetry
                  </span>
                  <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                    Sustainability
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Closed-loop PP Agent optimization balancing Alternative Fuels &amp; Raw Materials (AFR) to maintain specific heat consumption &lt;710 kcal/kg clinker, reducing CO2 intensity by 8.4%.
                </p>
              </div>

              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400 font-mono text-xs">
                    3. 80 GHz Ultrasonic Silo Level Radars
                  </span>
                  <span className="text-[10px] font-mono bg-sky-500/10 text-sky-300 px-2 py-0.5 rounded border border-sky-500/30">
                    Zero Variance
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Replaces manual dip-tape estimation with non-contact 80 GHz radar transmitters streaming real-time silo headspace to SAP MM &amp; NexusFlow to trigger autonomous replenishment POs.
                </p>
              </div>

              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400 font-mono text-xs">
                    4. Geo-Fenced Biometric e-POD &amp; FICO Auto-Settlement
                  </span>
                  <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                    Compliance
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Replaces 14-day paper LR reconciliation with GPS geo-fenced e-POD at the Tier-3 Unloading Bay, triggering instant SAP FICO freight settlement and automated damage deduction.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: MULTI-AGENT TOPOLOGY */}
          {activeTab === 'agents' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <span className="font-bold text-amber-400 text-xs block">01. Sales &amp; Distribution (SD_AGENT)</span>
                <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
                  Validates composite Sales Area key (<code className="text-slate-200">1100-10-01</code>), verifies 3-Tier customer credit availability, and checks Finished Goods silo stock.
                </p>
              </div>
              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <span className="font-bold text-amber-400 text-xs block">02. Production Planning (PP_AGENT)</span>
                <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
                  Triggered automatically on stock deficit. Computes stoichiometric BOM (OPC 53 / PPC) and applies the 1.4× Limestone-to-Clinker conversion factor.
                </p>
              </div>
              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <span className="font-bold text-amber-400 text-xs block">03. Materials Management (MM_AGENT)</span>
                <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
                  Scores raw material vendors on reliability and lead time, issuing automated Purchase Orders for Limestone, NTPC Fly Ash, and Mineral Gypsum.
                </p>
              </div>
              <div className="p-3.5 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <span className="font-bold text-amber-400 text-xs block">04. Dispatch &amp; TMS (TMS_AGENT)</span>
                <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
                  Fractures bulk tonnage into 40T/50T bulkers, assigns UHF RFID tags, and generates 64-char SHA-256 IRN Tax Invoices &amp; 12-digit E-Way Bills.
                </p>
              </div>
            </div>
          )}

          {/* TAB 5: STOICHIOMETRIC CALCULATOR */}
          {activeTab === 'bom' && (
            <div className="p-4 rounded border border-slate-800 bg-slate-950 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-amber-400 text-xs font-mono uppercase">
                    Interactive Stoichiometric Cement BOM &amp; Quarry Feedstock Calculator
                  </h4>
                  <p className="text-slate-400 text-[11px]">
                    Real-time kiln &amp; grinding mill material balance modeled on Rajgangpur plant chemistry
                  </p>
                </div>
                <div className="flex items-center space-x-2 font-mono text-xs">
                  <select
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value as any)}
                    className="bg-slate-900 border border-slate-700 p-1.5 rounded text-slate-100 font-semibold"
                  >
                    <option value="PPC">PPC (65% Clinker, 30% Fly Ash, 5% Gypsum)</option>
                    <option value="OPC53">OPC 53 (80% Clinker, 15% Additives, 5% Gypsum)</option>
                    <option value="SPECIALTY">Specialty (75% Clinker, 20% Slag, 5% Gypsum)</option>
                  </select>

                  <input
                    type="number"
                    min="10"
                    max="50000"
                    value={targetTonnage}
                    onChange={(e) => setTargetTonnage(Number(e.target.value))}
                    className="w-24 bg-slate-900 border border-slate-700 p-1.5 rounded text-amber-400 font-bold"
                  />
                  <span className="text-slate-400">MT</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs pt-2 border-t border-slate-800">
                <div className="bg-slate-900 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Rotary Kiln Clinker:</span>
                  <strong className="text-slate-100 text-sm tabular-nums">{clinkerNeeded.toLocaleString()} MT</strong>
                </div>
                <div className="bg-slate-900 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Captive Limestone (1.4× Clinker):</span>
                  <strong className="text-amber-400 text-sm tabular-nums">{limestoneNeeded.toLocaleString()} MT</strong>
                </div>
                <div className="bg-slate-900 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Mineral Gypsum (5% Retarder):</span>
                  <strong className="text-slate-100 text-sm tabular-nums">{gypsumNeeded.toLocaleString()} MT</strong>
                </div>
                <div className="bg-slate-900 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Fly Ash / Slag / Additives:</span>
                  <strong className="text-emerald-400 text-sm tabular-nums">{(flyAshNeeded || additivesNeeded).toLocaleString()} MT</strong>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: 15-STEP DISPATCH LIFECYCLE & ACCSYS RFID */}
          {activeTab === 'lifecycle' && (
            <div className="p-4 rounded border border-slate-800 bg-slate-950 space-y-3 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-amber-400 uppercase">
                  15-Step Outbound Dispatch Lifecycle &amp; ACCSYS Weighbridge Protocol
                </span>
                {onNavigateToTab && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateToTab('yard');
                      onClose();
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1 rounded transition flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Test ACCSYS Yard &amp; RFID Simulation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-[11px]">
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">01. Tender of Delivery</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">02. Order &amp; Credit Check</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">03. PP Mill Scheduling</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">04. MM Raw Procurement</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">05. Carrier Allocation</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">06. Yard Check-In</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">07. Calling to Gate</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">08. Gate-In UHF RFID</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">09. Tare Weight (WB-01)</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">10. Silo Spout Loading</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">11. Gross Weight (WB-02)</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">12. IRN &amp; E-Way Billing</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">13. Gate-Out Clearance</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">14. Transit GPS &amp; e-POD</div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">15. FICO Settlement</div>
              </div>
            </div>
          )}

          {/* TAB 7: VERCEL (FRONTEND) + RENDER (BACKEND) HOSTING */}
          {activeTab === 'cloud_deploy' && (
            <div className="p-4 rounded border border-slate-800 bg-slate-950 space-y-4 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="font-bold text-amber-400 uppercase block">
                    Split Cloud Deployment Architecture — Vercel (Frontend SPA) + Render (Express &amp; Socket.io Backend)
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    Preconfigured with <code className="text-slate-200">vercel.json</code>, <code className="text-slate-200">render.yaml</code>, <code className="text-slate-200">src/config/api.ts</code>, and Express/Socket.io CORS middleware
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-[11px]">
                  Active API Target: {API_BASE_URL || 'Same-Origin (/api/*)'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 p-3.5 rounded border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100 uppercase">Step 1: Deploy Backend on Render.com</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">render.yaml Ready</span>
                  </div>
                  <ul className="space-y-1 text-slate-300 text-[11px]">
                    <li>• Connect repository on Render as a <strong>Web Service</strong> (or Blueprint using <code className="text-amber-300">render.yaml</code>).</li>
                    <li>• <strong>Build Command:</strong> <code className="text-emerald-400">npm install --legacy-peer-deps</code> (or via <code className="text-slate-300">.npmrc</code>)</li>
                    <li>• <strong>Start Command:</strong> <code className="text-emerald-400">npm run start</code> (<code className="text-slate-400">tsx server.ts</code>)</li>
                    <li>• <strong>Environment Variables on Render:</strong>
                      <div className="mt-1 p-2 rounded bg-slate-950 border border-slate-800 text-[10px] space-y-0.5">
                        <div>NODE_ENV = <span className="text-amber-400">production</span></div>
                        <div>FRONTEND_URL = <span className="text-amber-400">https://your-app.vercel.app</span> (or <span className="text-amber-400">*</span>)</div>
                        <div className="text-emerald-400 font-semibold">✓ Zero AI API Keys required (self-contained autonomous engine)</div>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="bg-slate-900 p-3.5 rounded border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100 uppercase">Step 2: Deploy Frontend on Vercel.com</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">vercel.json Ready</span>
                  </div>
                  <ul className="space-y-1 text-slate-300 text-[11px]">
                    <li>• Import the same Git repository into <strong>Vercel</strong> (Framework Preset: <strong>Vite</strong>).</li>
                    <li>• <strong>Build Command:</strong> <code className="text-emerald-400">npm run build</code> · <strong>Output Dir:</strong> <code className="text-emerald-400">dist</code></li>
                    <li>• <strong>Environment Variables on Vercel:</strong>
                      <div className="mt-1 p-2 rounded bg-slate-950 border border-slate-800 text-[10px] space-y-0.5">
                        <div>VITE_API_URL = <span className="text-emerald-400">https://your-render-service.onrender.com</span></div>
                        <div>VITE_SOCKET_URL = <span className="text-emerald-400">https://your-render-service.onrender.com</span></div>
                      </div>
                    </li>
                    <li>• All REST <code className="text-amber-300">fetch(apiUrl(...))</code> and real-time <code className="text-amber-300">Socket.io</code> streams automatically route to Render.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
