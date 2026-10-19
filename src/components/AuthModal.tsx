import React, { useState } from 'react';
import { User, UserRole } from '../types/index.ts';
import { apiUrl } from '../config/api.ts';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  Lock, 
  ArrowRight, 
  AlertCircle,
  Truck,
  FileText,
  KeyRound
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onLoginSuccess: (user: User, role: UserRole) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess
}) => {
  const [identifier, setIdentifier] = useState('admin@nexusflow.scm');
  const [password, setPassword] = useState('Admin@2025');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const sampleAccounts = [
    {
      role: 'PLANT_ADMIN' as UserRole,
      title: 'Plant Logistics Head (Admin)',
      name: 'Yash Sharma',
      identifier: 'admin@nexusflow.scm',
      username: 'admin',
      password: 'Admin@2025',
      badge: 'Full Root Admin',
      icon: ShieldCheck,
      description: 'Complete plant orchestration: SD/PP/MM/TMS multi-agent execution, raw materials, SQL console, and database reset.'
    },
    {
      role: 'DO_OFFICER' as UserRole,
      title: 'Delivery Order (DO) Officer',
      name: 'Rajesh Mohanty',
      identifier: 'do.officer@nexusflow.scm',
      username: 'do_officer',
      password: 'Officer@2025',
      badge: 'Commercial Clearance',
      icon: FileText,
      description: 'Commercial dispatch desk: 3-tier customer hierarchy, credit checks, composite sales area codes, and load splitting.'
    },
    {
      role: 'TRANSPORTER' as UserRole,
      title: 'Fleet Carrier Transporter',
      name: 'Gurmeet Singh (Kalinga Logistics)',
      identifier: 'fleet.transporter@nexusflow.scm',
      username: 'transporter',
      password: 'Fleet@2025',
      badge: 'Yard & Weighbridge',
      icon: Truck,
      description: 'Carrier yard desk: bulker bay progression, WB-01/WB-02 tare/gross readings, RFID choke alerts, and QR bypass passes.'
    }
  ];

  const handleQuickFill = (acc: typeof sampleAccounts[0]) => {
    setIdentifier(acc.username);
    setPassword(acc.password);
    setError(null);
  };

  const handleQuickLogin = async (acc: typeof sampleAccounts[0]) => {
    setIdentifier(acc.username);
    setPassword(acc.password);
    await performLogin(acc.username, acc.password);
  };

  const performLogin = async (id: string, pwd: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: id, password: pwd })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }
      onLoginSuccess(data.user, data.role);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError('Please provide both Login ID and Password.');
      return;
    }
    await performLogin(identifier, password);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-lg w-full max-w-2xl shadow-2xl overflow-hidden my-8 text-slate-100">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-100 font-mono">
                  NexusFlow SCM Authentication &amp; Role Gateway (2025)
                </h3>
                <span className="text-slate-600">·</span>
                <span className="text-[11px] text-amber-400 font-mono font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  RBAC Credentials
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a preconfigured sample persona (including Admin ID &amp; Password) or sign in manually
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Active Session Info */}
          {currentUser && (
            <div className="bg-slate-950 p-3 rounded border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-400">Active Authenticated Session:</span>
                <strong className="text-slate-100">{currentUser.name}</strong>
                <span className="text-amber-400 font-bold">[{currentUser.role}]</span>
              </div>
              <span className="text-slate-400 text-[11px]">{currentUser.plant_unit}</span>
            </div>
          )}

          {/* 1-Click Sample Accounts Induction */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-amber-400 uppercase font-mono tracking-wide">
                Induced Sample Login Types &amp; Admin Credentials:
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                1-Click Autofill or Instant Login
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {sampleAccounts.map((acc) => {
                const Icon = acc.icon;
                const isCurrent = currentUser?.role === acc.role;

                return (
                  <div
                    key={acc.role}
                    className={`p-3.5 rounded border transition flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-amber-500/10 border-amber-500/50 ring-1 ring-amber-500/30'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">
                          {acc.badge}
                        </span>
                        <Icon className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <strong className="text-xs text-slate-100 block font-semibold leading-tight mb-0.5">
                        {acc.title}
                      </strong>
                      <span className="text-[11px] text-slate-300 block font-mono">
                        {acc.name}
                      </span>
                      <div className="mt-2 p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] space-y-0.5">
                        <div className="text-slate-400">
                          ID: <strong className="text-slate-100">{acc.username}</strong>
                        </div>
                        <div className="text-slate-400 truncate" title={acc.identifier}>
                          Email: <span className="text-slate-300">{acc.identifier}</span>
                        </div>
                        <div className="text-slate-400">
                          Pwd: <strong className="text-amber-400">{acc.password}</strong>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        {acc.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between gap-1.5 text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => handleQuickFill(acc)}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-2 py-1 rounded transition cursor-pointer"
                      >
                        Autofill
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickLogin(acc)}
                        disabled={isLoading}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-2.5 py-1 rounded transition flex items-center space-x-1 font-bold cursor-pointer"
                      >
                        <span>Instant Login</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Manual Login Form */}
          <form onSubmit={handleSubmit} className="border-t border-slate-800 pt-4 space-y-3 font-mono">
            <span className="text-xs font-bold text-slate-200 uppercase block font-mono">
              Manual Credential Verification
            </span>

            {error && (
              <div className="p-2.5 bg-rose-950/60 border border-rose-700/60 text-rose-300 rounded text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Login ID (Username or Email):</label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin / do_officer / transporter"
                  className="w-full bg-slate-950 text-slate-100 p-2 rounded border border-slate-700 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Password:</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin@2025"
                  className="w-full bg-slate-950 text-amber-400 font-bold p-2 rounded border border-slate-700 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isLoading ? 'Authenticating...' : 'Authenticate & Switch Workspace'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
