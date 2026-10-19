import React from 'react';
import { 
  RotateCcw, 
  Truck, 
  FileText, 
  Layers, 
  Terminal, 
  Zap,
  Cpu,
  BookOpen,
  ChevronDown,
  ChevronUp,
  KeyRound,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { User, UserRole } from '../types/index.ts';

interface HeaderProps {
  currentTab: 'command' | 'tms' | 'yard' | 'ledger' | 'guide';
  setCurrentTab: (tab: 'command' | 'tms' | 'yard' | 'ledger' | 'guide') => void;
  currentRole: UserRole;
  currentUser: User | null;
  onRoleChange: (role: UserRole) => void;
  onOpenAuthModal: () => void;
  isGuideDrawerOpen: boolean;
  onToggleGuideDrawer: () => void;
  isLLMMode: boolean;
  onToggleLLM: (val: boolean) => void;
  onResetDB: () => void;
  isResetting: boolean;
  activeOrderCount: number;
  inPlantTrucksCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  currentRole,
  currentUser,
  onRoleChange,
  onOpenAuthModal,
  isGuideDrawerOpen,
  onToggleGuideDrawer,
  isLLMMode,
  onToggleLLM,
  onResetDB,
  isResetting,
  activeOrderCount,
  inPlantTrucksCount
}) => {
  const roleBadgeLabel =
    currentRole === 'PLANT_ADMIN'
      ? 'ADMIN: Yash Sharma'
      : currentRole === 'DO_OFFICER'
      ? 'DO OFFICER: Rajesh Mohanty'
      : 'TRANSPORTER: Gurmeet Singh';

  return (
    <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur-md sticky top-0 z-40">
      {/* Top Executive Context & Expandable Architecture/User Guide Bar */}
      <div className="px-6 py-1.5 border-b border-slate-800/80 bg-slate-900/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center space-x-2.5 text-xs">
          <span className="font-bold text-amber-400 font-mono tracking-tight">
            NEXUSFLOW SCM (2025)
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300">
            Autonomous Logistics Architecture by <strong className="text-white font-semibold">Yash Sharma</strong>
          </span>
          <span className="hidden xl:inline text-slate-700">·</span>
          <span className="hidden xl:inline text-slate-400 font-mono text-[11px]">
            Ref: DCBL Rajgangpur Cement Works
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
          {/* Expandable Top Button for Architecture Guide, User Guide & Sample Data Induction */}
          <button
            type="button"
            onClick={onToggleGuideDrawer}
            className={`px-3 py-1 rounded border text-xs font-mono font-semibold flex items-center space-x-1.5 transition cursor-pointer ${
              isGuideDrawerOpen
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30'
            }`}
            title="Expand Architecture Guide, User Manual, Sample Data Induction & DCBL Upgradations"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Architecture, User Guide &amp; Sample Data</span>
            {isGuideDrawerOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <div className="hidden md:flex items-center space-x-2.5 text-slate-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            <span>Orders: <strong className="text-slate-100 font-bold tabular-nums">{activeOrderCount}</strong></span>
            <span className="text-slate-700">·</span>
            <span>Yard Bulkers: <strong className="text-amber-400 font-bold tabular-nums">{inPlantTrucksCount}</strong></span>
          </div>

          {/* Engine Mode Toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded p-0.5">
            <button
              type="button"
              onClick={() => onToggleLLM(false)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors flex items-center space-x-1 cursor-pointer ${
                !isLLMMode 
                  ? 'bg-slate-800 text-amber-400 font-semibold border border-slate-700' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Deterministic simulation engine with stoichiometric rule execution"
            >
              <Zap className="w-3 h-3" />
              <span>Deterministic Engine</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleLLM(true)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors flex items-center space-x-1 cursor-pointer ${
                isLLMMode 
                  ? 'bg-amber-500 text-slate-950 font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Autonomous multi-agent reasoning engine"
            >
              <Cpu className="w-3 h-3" />
              <span>Autonomous Agentic</span>
            </button>
          </div>

          {/* Reset Baseline */}
          <button
            type="button"
            onClick={onResetDB}
            disabled={isResetting}
            className="flex items-center space-x-1 bg-slate-950 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded border border-slate-800 transition cursor-pointer disabled:opacity-50"
            title="Reset operational data store to 2025 research seed"
          >
            <RotateCcw className={`w-3 h-3 ${isResetting ? 'animate-spin text-amber-400' : 'text-slate-400'}`} />
            <span>{isResetting ? 'Resetting...' : 'Reset Seed'}</span>
          </button>
        </div>
      </div>

      {/* Primary Workspace Navigation & Role Authentication Bar */}
      <div className="px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
        
        {/* Zone 1: Brand Emblem */}
        <div className="flex items-center space-x-3 whitespace-nowrap shrink-0">
          <div className="w-8 h-8 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center font-bold text-amber-400 font-mono text-xs shadow-inner">
            NF
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold tracking-tight text-slate-100 font-mono">
                NexusFlow <span className="text-amber-400">SCM</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-900 text-slate-400 border border-slate-800 rounded">
                v2025.4
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono block">
              Autonomous Supply Chain &amp; Plant Dispatch
            </span>
          </div>
        </div>

        {/* Zone 2: Core Operational Tabs */}
        <nav className="flex items-center flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setCurrentTab('command')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentTab === 'command'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>1. Command Center</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentTab('tms')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentTab === 'tms'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2. TMS Order Splitting</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentTab('yard')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentTab === 'yard'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>3. ACCSYS Yard &amp; WB</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentTab('ledger')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentTab === 'ledger'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>4. Enterprise Ledger</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentTab('guide')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentTab === 'guide'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                : 'text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>5. Full Manual &amp; Specs</span>
          </button>
        </nav>

        {/* Zone 3: Active Role Switcher & Sample Credentials Trigger */}
        <div className="flex items-center space-x-2 whitespace-nowrap shrink-0">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded px-2 py-1 space-x-2">
            <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">Role:</span>
            <select
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className="bg-slate-950 text-slate-100 text-xs rounded px-2 py-1 border border-slate-700 focus:outline-none focus:border-amber-500 font-mono font-semibold cursor-pointer"
              title="Switch active operational role workspace"
            >
              <option value="PLANT_ADMIN">Plant Admin (Yash Sharma)</option>
              <option value="DO_OFFICER">DO Officer (Rajesh Mohanty)</option>
              <option value="TRANSPORTER">Transporter (Gurmeet Singh)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenAuthModal}
            className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/40 px-2.5 py-1.5 rounded text-xs font-mono font-semibold transition cursor-pointer"
            title="View Sample Login IDs, Admin Credentials & Switch Account"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{currentUser ? currentUser.username : 'Sample Login IDs'}</span>
            <span className="md:hidden">Login</span>
          </button>
        </div>
      </div>
    </header>
  );
};
