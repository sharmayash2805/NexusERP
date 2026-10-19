import React, { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { apiUrl, SOCKET_URL } from './config/api.ts';
import { 
  User,
  Customer, 
  Material, 
  Vendor, 
  TransporterFleet, 
  SalesOrder, 
  ProductionJob, 
  PurchaseOrder, 
  ShipmentLoad, 
  AgentAuditLog, 
  DamageClaim, 
  UserRole,
  AgentName,
  GateStage
} from './types/index.ts';

import { Header } from './components/Header.tsx';
import { TopGuideDrawer } from './components/TopGuideDrawer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CommandCenter } from './components/CommandCenter.tsx';
import { TMSPortal } from './components/TMSPortal.tsx';
import { YardControl } from './components/YardControl.tsx';
import { SAPLedger } from './components/SAPLedger.tsx';
import { ArchitectureGuide } from './components/ArchitectureGuide.tsx';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'command' | 'tms' | 'yard' | 'ledger' | 'guide'>('command');
  const [currentRole, setCurrentRole] = useState<UserRole>('PLANT_ADMIN');
  const [users, setUsers] = useState<User[]>([]);
  const [isAgenticMode, setIsAgenticMode] = useState<boolean>(false);

  // Top Expandable Architecture/User Guide Drawer & Auth Modal State
  const [isGuideDrawerOpen, setIsGuideDrawerOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Core Data
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [fleet, setFleet] = useState<TransporterFleet[]>([]);
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [productionJobs, setProductionJobs] = useState<ProductionJob[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [shipmentsLoads, setShipmentsLoads] = useState<ShipmentLoad[]>([]);
  const [auditLogs, setAuditLogs] = useState<AgentAuditLog[]>([]);
  const [damageClaims, setDamageClaims] = useState<DamageClaim[]>([]);

  // Pipeline Real-time State
  const [activeAgent, setActiveAgent] = useState<AgentName | null>(null);
  const [agentStates, setAgentStates] = useState<Record<AgentName, 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR'>>({
    SD_AGENT: 'IDLE',
    PP_AGENT: 'IDLE',
    MM_AGENT: 'IDLE',
    TMS_AGENT: 'IDLE'
  });
  const [currentTool, setCurrentTool] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);
  const [isResettingDB, setIsResettingDB] = useState<boolean>(false);

  const showNotice = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner(prev => (prev === msg ? null : prev));
    }, 4500);
  };

  // Fetch Full State from Server
  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/state'));
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setCustomers(data.customers || []);
        setMaterials(data.materials || []);
        setVendors(data.vendors || []);
        setFleet(data.fleet || []);
        setOrders(data.sales_orders || []);
        setProductionJobs(data.production_jobs || []);
        setPurchaseOrders(data.purchase_orders || []);
        setShipmentsLoads(data.shipments_loads || []);
        setAuditLogs(data.agent_audit_logs || []);
        setDamageClaims(data.damage_claims || []);
        if (data.currentRole) setCurrentRole(data.currentRole);
        if (typeof data.isAgenticMode === 'boolean') {
          setIsAgenticMode(data.isAgenticMode);
        } else if (typeof data.isLLMMode === 'boolean') {
          setIsAgenticMode(data.isLLMMode);
        }
      }
    } catch (err) {
      console.error('Failed to fetch plant state:', err);
    }
  }, []);

  // Initial load & Socket.io setup
  useEffect(() => {
    fetchState();

    const socket: Socket = SOCKET_URL
      ? io(SOCKET_URL, { transports: ['websocket', 'polling'] })
      : io();

    socket.on('agent:thought', (payload) => {
      setActiveAgent(payload.agent);
      setAgentStates(prev => ({
        ...prev,
        [payload.agent]: 'RUNNING'
      }));
    });

    socket.on('agent:tool_call', (payload) => {
      setCurrentTool(payload.tool);
      setAuditLogs(prev => [
        {
          id: `LOG-${Date.now()}-${Math.random()}`,
          order_id: payload.orderId,
          agent_name: payload.agent,
          action_type: 'TOOL_EXECUTION',
          thought_reasoning: `Executed tool ${payload.tool}()`,
          tool_called: payload.tool,
          payload_json: payload.payload,
          timestamp: payload.timestamp || new Date().toISOString()
        },
        ...prev
      ]);
    });

    socket.on('pipeline:state', (payload) => {
      if (payload.status === 'RUNNING') {
        setActiveAgent(payload.activeAgent);
        setAgentStates(prev => ({ ...prev, [payload.activeAgent]: 'RUNNING' }));
      } else if (payload.status === 'COMPLETED') {
        setAgentStates(prev => ({ ...prev, [payload.activeAgent]: 'COMPLETED' }));
        if (payload.activeAgent === 'TMS_AGENT') {
          setActiveAgent(null);
          setCurrentTool(null);
        }
      }
    });

    socket.on('inventory:updated', () => {
      fetchState();
    });

    socket.on('order:created', (newOrder) => {
      setOrders(prev => [newOrder, ...prev]);
    });

    socket.on('order:status_changed', ({ orderId, status, lifecycleStep }) => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, lifecycle_step: lifecycleStep || o.lifecycle_step } : o));
    });

    socket.on('production:scheduled', (job) => {
      setProductionJobs(prev => [job, ...prev]);
    });

    socket.on('po:created', (po) => {
      setPurchaseOrders(prev => [po, ...prev]);
    });

    socket.on('tms:load_created', (load) => {
      setShipmentsLoads(prev => [load, ...prev]);
    });

    socket.on('yard:truck_advanced', ({ loadId, stage }) => {
      setShipmentsLoads(prev => prev.map(l => l.load_id === loadId ? { ...l, gate_status: stage } : l));
      fetchState();
    });

    socket.on('yard:bottleneck_detected', ({ vehicleId }) => {
      setFleet(prev => prev.map(v => v.id === vehicleId ? { ...v, bottleneck_flag: true, rfid_latency_ms: 48500 } : v));
    });

    socket.on('yard:bottleneck_resolved', ({ vehicleId, qrToken }) => {
      setFleet(prev => prev.map(v => v.id === vehicleId ? { ...v, bottleneck_flag: false, qr_pass_issued: true, rfid_latency_ms: 45 } : v));
      setShipmentsLoads(prev => prev.map(l => l.vehicle_id === vehicleId ? { ...l, qr_bypass_token: qrToken, rfid_latency_ms: 45 } : l));
    });

    socket.on('system:role_changed', ({ role }) => {
      setCurrentRole(role);
    });

    socket.on('system:mode_changed', ({ agenticMode }) => {
      setIsAgenticMode(agenticMode);
    });

    socket.on('system:db_reset', () => {
      fetchState();
      setAgentStates({
        SD_AGENT: 'IDLE',
        PP_AGENT: 'IDLE',
        MM_AGENT: 'IDLE',
        TMS_AGENT: 'IDLE'
      });
      setActiveAgent(null);
      setCurrentTool(null);
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchState]);

  const currentUser = users.find(u => u.role === currentRole) || users[0] || null;

  // Submit Order Handler
  const handleSubmitOrder = async (params: {
    customerId: string;
    materialId: string;
    quantityTonnes: number;
    salesOrgCode?: string;
    distChannelCode?: string;
    divisionCode?: string;
  }) => {
    setIsSubmittingOrder(true);
    setAgentStates({
      SD_AGENT: 'RUNNING',
      PP_AGENT: 'IDLE',
      MM_AGENT: 'IDLE',
      TMS_AGENT: 'IDLE'
    });
    try {
      const res = await fetch(apiUrl('/api/orders'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to submit order');
      }
      const data = await res.json();
      await fetchState();
      showNotice(`Dispatched Order ${data.order?.order_code || ''} (${params.quantityTonnes} MT) across ${data.loads?.length || 0} bulkers.`);
    } catch (err: any) {
      showNotice(`Order Notice: ${err.message}`);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Yard Actions
  const handleAdvanceTruck = async (loadId: string, nextStage: GateStage) => {
    try {
      await fetch(apiUrl('/api/yard/advance-truck'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loadId, nextStage })
      });
      await fetchState();
      showNotice(`Load ${loadId} advanced to stage: ${nextStage}`);
    } catch (err) {
      console.error('Failed to advance truck:', err);
    }
  };

  const handleSimulateBottleneck = async (vehicleId: string) => {
    try {
      await fetch(apiUrl('/api/yard/simulate-bottleneck'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId })
      });
      await fetchState();
      showNotice(`Simulated >40s UHF RFID choke on vehicle ${vehicleId}`);
    } catch (err) {
      console.error('Failed to trigger bottleneck:', err);
    }
  };

  const handleResolveBottleneck = async (vehicleId: string) => {
    try {
      await fetch(apiUrl('/api/yard/resolve-bottleneck'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId })
      });
      await fetchState();
      showNotice(`Issued Emergency Cryptographic QR Bypass Pass for ${vehicleId}`);
    } catch (err) {
      console.error('Failed to resolve bottleneck:', err);
    }
  };

  const handleRoleChange = async (role: UserRole) => {
    try {
      await fetch(apiUrl('/api/auth/switch-role'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      setCurrentRole(role);
      const targetUser = users.find(u => u.role === role);
      showNotice(`Switched active workspace role to ${role} (${targetUser?.name || role})`);
    } catch (err) {
      console.error('Failed to switch role:', err);
    }
  };

  const handleLoginSuccess = (user: User, role: UserRole) => {
    setCurrentRole(role);
    showNotice(`Authenticated as ${user.name} [${role}]`);
  };

  const handleToggleLLM = async (val: boolean) => {
    try {
      await fetch(apiUrl('/api/mode/toggle-agentic'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: val })
      });
      setIsAgenticMode(val);
      showNotice(val ? 'Switched to Autonomous Agentic Engine' : 'Switched to Deterministic Simulation Engine');
    } catch (err) {
      console.error('Failed to toggle agentic mode:', err);
    }
  };

  const handleResetDB = async () => {
    setIsResettingDB(true);
    try {
      await fetch(apiUrl('/api/db/reset'), { method: 'POST' });
      await fetchState();
      showNotice('Operational data store reset to 2025 baseline seed.');
    } catch (err) {
      console.error('Failed to reset DB:', err);
    } finally {
      setIsResettingDB(false);
    }
  };

  const handleExecuteSQL = async (sql: string) => {
    const res = await fetch(apiUrl('/api/db/query'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql })
    });
    return await res.json();
  };

  const inPlantTrucksCount = fleet.filter(f => f.status === 'IN_PLANT').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        currentRole={currentRole}
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        isGuideDrawerOpen={isGuideDrawerOpen}
        onToggleGuideDrawer={() => setIsGuideDrawerOpen(prev => !prev)}
        isLLMMode={isAgenticMode}
        onToggleLLM={handleToggleLLM}
        onResetDB={handleResetDB}
        isResetting={isResettingDB}
        activeOrderCount={orders.length}
        inPlantTrucksCount={inPlantTrucksCount}
      />

      {/* Top Expandable Architecture, User Guide & Sample Data Induction Drawer */}
      <TopGuideDrawer
        isOpen={isGuideDrawerOpen}
        onClose={() => setIsGuideDrawerOpen(false)}
        onNavigateToTab={(tab) => setCurrentTab(tab)}
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Toast Notification Strip */}
      {statusBanner && (
        <div className="bg-amber-500/15 border-b border-amber-500/40 px-6 py-2 text-xs font-mono text-amber-300 flex items-center justify-between">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-amber-400 hover:text-white font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="flex-1 pb-12">
        {currentTab === 'command' && (
          <CommandCenter
            customers={customers}
            materials={materials}
            orders={orders}
            auditLogs={auditLogs}
            activeAgent={activeAgent}
            agentStates={agentStates}
            currentTool={currentTool}
            onSubmitOrder={handleSubmitOrder}
            isSubmitting={isSubmittingOrder}
            onClearLogs={() => setAuditLogs([])}
            currentRole={currentRole}
            currentUser={currentUser}
            onRoleChange={handleRoleChange}
            onNavigateToTab={setCurrentTab}
            onOpenGuideDrawer={() => setIsGuideDrawerOpen(true)}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'tms' && (
          <TMSPortal
            loads={shipmentsLoads}
            orders={orders}
            fleet={fleet}
            customers={customers}
            materials={materials}
            currentRole={currentRole}
          />
        )}

        {currentTab === 'yard' && (
          <YardControl
            fleet={fleet}
            loads={shipmentsLoads}
            onAdvanceTruck={handleAdvanceTruck}
            onSimulateBottleneck={handleSimulateBottleneck}
            onResolveBottleneck={handleResolveBottleneck}
            currentRole={currentRole}
          />
        )}

        {currentTab === 'ledger' && (
          <SAPLedger
            purchaseOrders={purchaseOrders}
            productionJobs={productionJobs}
            damageClaims={damageClaims}
            onExecuteSQL={handleExecuteSQL}
            currentRole={currentRole}
          />
        )}

        {currentTab === 'guide' && (
          <ArchitectureGuide />
        )}
      </main>

      {/* Authentication & Sample Login Credentials Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Precision Dark Industrial Footer (2025) */}
      <footer className="border-t border-slate-800 bg-slate-900 py-3 px-6 text-xs font-mono text-slate-400 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-amber-400 font-bold">NexusFlow SCM (2025)</span>
          <span>·</span>
          <span>Autonomous Logistics Research &amp; Architecture by <strong className="text-slate-100 font-semibold">Yash Sharma</strong></span>
        </div>
        <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
          <span>Case Reference: DCBL Rajgangpur Cement Works</span>
          <span>·</span>
          <span>SAP SD · PP · MM · FICO &amp; Blue Yonder TMS</span>
          <span>·</span>
          <span>ACCSYS UHF RFID &amp; Weighbridge</span>
        </div>
      </footer>
    </div>
  );
}
