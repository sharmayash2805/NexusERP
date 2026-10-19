import React, { useState } from 'react';
import { 
  BookOpen, 
  Cpu, 
  Calculator, 
  Workflow, 
  Radio, 
  Database, 
  Lightbulb, 
  KeyRound,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const ArchitectureGuide: React.FC = () => {
  const [targetTonnage, setTargetTonnage] = useState<number>(1000);
  const [targetGrade, setTargetGrade] = useState<'OPC53' | 'PPC' | 'SPECIALTY'>('PPC');

  const clinkerRatio = targetGrade === 'OPC53' ? 0.80 : targetGrade === 'PPC' ? 0.65 : 0.75;
  const gypsumRatio = 0.05;
  const flyAshRatio = targetGrade === 'PPC' ? 0.30 : 0.0;
  const additivesRatio = targetGrade === 'OPC53' ? 0.15 : targetGrade === 'SPECIALTY' ? 0.20 : 0.0;

  const clinkerNeeded = Math.round(targetTonnage * clinkerRatio);
  const limestoneNeeded = Math.round(clinkerNeeded * 1.4);
  const gypsumNeeded = Math.round(targetTonnage * gypsumRatio);
  const flyAshNeeded = Math.round(targetTonnage * flyAshRatio);
  const additivesNeeded = Math.round(targetTonnage * additivesRatio);

  return (
    <div className="p-6 max-w-[1700px] mx-auto space-y-6 text-slate-100">
      
      {/* Hero Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-slate-100 font-mono">
                NexusFlow SCM — Comprehensive System Architecture, Sample Data &amp; User Manual (2025)
              </h1>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-bold">
                Author: Yash Sharma
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Operational Case Reference: Dalmia Cement Bharat Limited (DCBL), Rajgangpur Cement Works, Sundergarh, Odisha (Year 2025)
            </p>
          </div>
        </div>
        <div className="font-mono text-xs bg-slate-950 px-3.5 py-2 rounded border border-slate-800 text-slate-300">
          System Timestamp: <strong className="text-amber-400">2025</strong> · Engine: <strong className="text-emerald-400">Multi-Agent + Deterministic</strong>
        </div>
      </div>

      {/* Section 1: User Guide & Sample Login Credentials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-100 font-mono uppercase">
              1. Step-by-Step User Operations Guide
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">Step 1: Direct Dispatch Order Entry</strong>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Navigate to <strong>1. Command Center</strong>. Select a 1-Click Scenario (e.g., <em>1,000T PPC Deficit</em>) or configure Customer, Material, Tonnage, and Sales Area (<code className="text-amber-300">1100-10-01</code>), then click <strong>Execute Autonomous Dispatch Pipeline</strong>.
              </p>
            </div>

            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">Step 2: TMS Order Splitting &amp; GST Docs</strong>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Open <strong>2. TMS Order Splitting</strong> to inspect how bulk orders are fractured into 40T/50T road bulkers. Click <strong>Compliance Docs</strong> on any row to view the 64-char SHA-256 IRN Tax Invoice, 12-digit NIC E-Way Bill, and Gate Pass.
              </p>
            </div>

            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">Step 3: ACCSYS Weighbridge &amp; RFID Bypass</strong>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Open <strong>3. ACCSYS Yard &amp; WB</strong> to advance trucks across Security Gate, Tare (WB-01), Silo Loading, and Gross (WB-02). Click <strong>Choke</strong> to simulate a &gt;40s RFID timeout, then click <strong>Issue Emergency QR Bypass Pass</strong>.
              </p>
            </div>

            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">Step 4: Cross-Module Ledger &amp; SQL Console</strong>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Open <strong>4. Enterprise Ledger</strong> to verify SAP MM Purchase Orders, SAP PP Mill Grinding Batches, FICO Carrier Transit Damage Debits, and execute live SQL queries against the database.
              </p>
            </div>
          </div>
        </div>

        {/* Sample Login Credentials Table */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4 font-mono">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-100 uppercase">
              2. Induced Login Types &amp; Admin Credentials
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded bg-slate-950 border border-slate-800">
              <div className="flex justify-between items-center">
                <strong className="text-amber-400">[PLANT_ADMIN] — Yash Sharma</strong>
                <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">Root Admin</span>
              </div>
              <div className="text-slate-300 text-[11px] mt-1">
                Login ID: <strong className="text-white">admin</strong> or <strong className="text-white">admin@nexusflow.scm</strong>
              </div>
              <div className="text-slate-300 text-[11px]">
                Password: <strong className="text-amber-400">Admin@2025</strong>
              </div>
            </div>

            <div className="p-3 rounded bg-slate-950 border border-slate-800">
              <div className="flex justify-between items-center">
                <strong className="text-sky-400">[DO_OFFICER] — Rajesh Mohanty</strong>
                <span className="text-[10px] bg-sky-500/10 text-sky-300 px-2 py-0.5 rounded border border-sky-500/30">Commercial Desk</span>
              </div>
              <div className="text-slate-300 text-[11px] mt-1">
                Login ID: <strong className="text-white">do_officer</strong> or <strong className="text-white">do.officer@nexusflow.scm</strong>
              </div>
              <div className="text-slate-300 text-[11px]">
                Password: <strong className="text-amber-400">Officer@2025</strong>
              </div>
            </div>

            <div className="p-3 rounded bg-slate-950 border border-slate-800">
              <div className="flex justify-between items-center">
                <strong className="text-emerald-400">[TRANSPORTER] — Gurmeet Singh</strong>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">Carrier / Yard</span>
              </div>
              <div className="text-slate-300 text-[11px] mt-1">
                Login ID: <strong className="text-white">transporter</strong> or <strong className="text-white">fleet.transporter@nexusflow.scm</strong>
              </div>
              <div className="text-slate-300 text-[11px]">
                Password: <strong className="text-amber-400">Fleet@2025</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Explicit Sample Data Induction Details */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
          <Database className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-100 font-mono uppercase">
            3. Explicit Sample Data Induction Architecture (Year 2025)
          </h2>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          All operational tables are deterministically pre-seeded in <code className="text-amber-400 font-mono">src/server/db.ts</code> and persisted to <code className="text-amber-400 font-mono">data/nexus_db.json</code> so the application boots with a complete, realistic Rajgangpur Cement Works enterprise dataset stamped to 2025:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          <div className="p-4 rounded bg-slate-950 border border-slate-800 space-y-1.5">
            <strong className="font-mono text-amber-400 block">A. 3-Tier Customer Master (5 Accounts)</strong>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Enforces SAP SD hierarchy: <strong>Tier 1 (Sold-To Party)</strong>, <strong>Tier 2 (Ship-To Consignee)</strong>, and <strong>Tier 3 (Unloading Bay)</strong> across Trade (Eastern Builders), Regional Depot (Cuttack), Institutional (L&amp;T Biju Expressway), Export (Mongla Port), and Carrier Salvage accounts.
            </p>
          </div>

          <div className="p-4 rounded bg-slate-950 border border-slate-800 space-y-1.5">
            <strong className="font-mono text-amber-400 block">B. Stoichiometric Silos &amp; Raw Materials (7 Items)</strong>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Finished Goods Silos (OPC 53, PPC, Specialty Slag), Semi-Finished Rotary Kiln Clinker (1.4× Limestone conversion factor), and Inbound Raw Materials (Captive Limestone, NTPC Talcher Fly Ash, Paradip Mineral Gypsum).
            </p>
          </div>

          <div className="p-4 rounded bg-slate-950 border border-slate-800 space-y-1.5">
            <strong className="font-mono text-amber-400 block">C. UHF RFID Bulker Fleet &amp; Compliance (10 Trucks)</strong>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              10 bulkers (20T, 40T, 50T) with fixed UHF tags (<code className="text-slate-200 font-mono">RFID-DCBL-8801..8810</code>), pre-induced with 2025 Load IDs, WB-01/WB-02 weighments, 64-character SHA-256 IRN hashes, and 12-digit NIC E-Way Bills.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Evaluated DCBL Internship Upgradations & Stoichiometric Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-100 font-mono uppercase">
              4. Evaluated Upgradations for DCBL Rajgangpur Plant (2025)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">1. Automated FOIS Rail Rake Siding</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Optical wagon RFID scanning at Rajgangpur private rail siding linked to Indian Railways FOIS, cutting rake turnaround by 3.5 hours.
              </p>
            </div>
            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">2. Kiln AFR &amp; Specific Heat Telemetry</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Closed-loop PP Agent optimization of Alternative Fuels (AFR) maintaining specific heat &lt;710 kcal/kg clinker (-8.4% CO2).
              </p>
            </div>
            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">3. 80 GHz Ultrasonic Silo Radars</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Non-contact radar level transmitters feeding live silo inventory via Modbus TCP to eliminate dip-tape variance.
              </p>
            </div>
            <div className="p-3.5 rounded bg-slate-950 border border-slate-800 space-y-1">
              <strong className="font-mono text-amber-400 block">4. Geo-Fenced Biometric e-POD</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Instant digital POD at Tier-3 Unloading Bay triggering automated SAP FICO carrier freight settlement.
              </p>
            </div>
          </div>
        </div>

        {/* Stoichiometric Calculator */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4 font-mono">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
            <Calculator className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-100 uppercase">
              5. Interactive Stoichiometric Calculator
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Cement Grade</label>
                <select
                  value={targetGrade}
                  onChange={(e) => setTargetGrade(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-slate-100"
                >
                  <option value="PPC">PPC (65% Clinker)</option>
                  <option value="OPC53">OPC 53 (80% Clinker)</option>
                  <option value="SPECIALTY">Specialty (75% Clinker)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Batch Tonnage (MT)</label>
                <input
                  type="number"
                  value={targetTonnage}
                  onChange={(e) => setTargetTonnage(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-amber-400 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Clinker Required</span>
                <strong className="text-slate-100 text-sm">{clinkerNeeded.toLocaleString()} MT</strong>
              </div>
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Limestone (1.4× Clinker)</span>
                <strong className="text-amber-400 text-sm">{limestoneNeeded.toLocaleString()} MT</strong>
              </div>
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Mineral Gypsum (5%)</span>
                <strong className="text-slate-100 text-sm">{gypsumNeeded.toLocaleString()} MT</strong>
              </div>
              <div className="p-3 rounded bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Fly Ash / Additives</span>
                <strong className="text-emerald-400 text-sm">{(flyAshNeeded || additivesNeeded).toLocaleString()} MT</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
