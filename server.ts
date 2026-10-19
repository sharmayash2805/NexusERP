import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { db } from './src/server/db.ts';
import { orchestrator, setSocketIO, emitAgentEvent } from './src/server/orchestrator.ts';
import { UserRole } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(origin => origin.trim()).filter(Boolean)
  : '*';

const io = new SocketIOServer(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

setSocketIO(io);

// Security & Cross-Origin (CORS) headers for Vercel Frontend <-> Render Backend split hosting
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestOrigin = req.headers.origin;
  if (allowedOrigins === '*') {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin || '*');
  } else if (requestOrigin && Array.isArray(allowedOrigins) && allowedOrigins.includes(requestOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
  } else if (Array.isArray(allowedOrigins) && allowedOrigins.length > 0) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigins[0]);
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use(express.json());

// Current active session state
let currentRole: UserRole = 'PLANT_ADMIN';
let isAgenticMode = false;

// Socket.io connection handling
io.on('connection', (socket) => {
  socket.emit('system:connected', {
    systemName: 'NexusFlow SCM',
    author: 'Yash Sharma',
    role: currentRole,
    agenticMode: isAgenticMode,
    timestamp: new Date().toISOString()
  });

  socket.on('disconnect', () => {
    // Client disconnected
  });
});

// API Routes
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    system: 'NexusFlow SCM: Autonomous Logistics Orchestrator (2025)',
    author: 'Yash Sharma',
    hostingMode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    corsAllowedOrigins: allowedOrigins,
    timestamp: new Date().toISOString()
  });
});

// Authentication & Role
app.get('/api/auth/me', (req: Request, res: Response) => {
  const users = db.getUsers();
  const currentUser = users.find(u => u.role === currentRole) || users[0];
  res.json({
    user: currentUser,
    role: currentRole,
    agenticMode: isAgenticMode,
    allUsers: users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      username: u.username,
      role: u.role,
      title: u.title,
      samplePassword: u.password
    }))
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { identifier, password } = req.body;
  const users = db.getUsers();
  const matched = users.find(
    u => (u.email.toLowerCase() === String(identifier).toLowerCase() || 
          u.username?.toLowerCase() === String(identifier).toLowerCase()) &&
         u.password === password
  );

  if (!matched) {
    return res.status(401).json({ error: 'Invalid credentials. Please select one of the preconfigured sample personas.' });
  }

  currentRole = matched.role;
  emitAgentEvent('system:role_changed', { role: currentRole, user: matched });
  res.json({
    success: true,
    user: matched,
    role: currentRole
  });
});

app.get('/api/sample-data-induction', (req: Request, res: Response) => {
  res.json(db.getSampleDataInductionDetails());
});

app.post('/api/auth/switch-role', (req: Request, res: Response) => {
  const { role } = req.body;
  if (['PLANT_ADMIN', 'DO_OFFICER', 'TRANSPORTER'].includes(role)) {
    currentRole = role as UserRole;
    const users = db.getUsers();
    const currentUser = users.find(u => u.role === currentRole) || users[0];
    emitAgentEvent('system:role_changed', { role: currentRole, user: currentUser });
    res.json({ success: true, role: currentRole, user: currentUser });
  } else {
    res.status(400).json({ error: 'Invalid role specification' });
  }
});

app.post('/api/mode/toggle-agentic', (req: Request, res: Response) => {
  const { enabled } = req.body;
  isAgenticMode = Boolean(enabled);
  orchestrator.setAgenticMode(isAgenticMode);
  emitAgentEvent('system:mode_changed', { agenticMode: isAgenticMode });
  res.json({ success: true, agenticMode: isAgenticMode });
});

// Backward compatibility alias for toggle
app.post('/api/mode/toggle-llm', (req: Request, res: Response) => {
  const { enabled } = req.body;
  isAgenticMode = Boolean(enabled);
  orchestrator.setAgenticMode(isAgenticMode);
  emitAgentEvent('system:mode_changed', { agenticMode: isAgenticMode });
  res.json({ success: true, llmMode: isAgenticMode, agenticMode: isAgenticMode });
});

// Full state snapshot
app.get('/api/state', (req: Request, res: Response) => {
  res.json({
    users: db.getUsers(),
    customers: db.getCustomers(),
    materials: db.getMaterials(),
    vendors: db.getVendors(),
    fleet: db.getFleet(),
    sales_orders: db.getSalesOrders(),
    production_jobs: db.getProductionJobs(),
    purchase_orders: db.getPurchaseOrders(),
    shipments_loads: db.getShipments(),
    agent_audit_logs: db.getAuditLogs(),
    damage_claims: db.getDamageClaims(),
    currentRole,
    isAgenticMode,
    isLLMMode: isAgenticMode
  });
});

// Create Sales Order & Trigger Multi-Agent Pipeline with strict validation
app.post('/api/orders', async (req: Request, res: Response) => {
  try {
    const { customerId, materialId, quantityTonnes, salesOrgCode, distChannelCode, divisionCode } = req.body;

    if (!customerId || typeof customerId !== 'string') {
      res.status(400).json({ error: 'Valid customerId is required' });
      return;
    }
    if (!materialId || typeof materialId !== 'string') {
      res.status(400).json({ error: 'Valid materialId is required' });
      return;
    }

    const qty = Number(quantityTonnes);
    if (isNaN(qty) || !Number.isFinite(qty) || qty <= 0 || qty > 10000) {
      res.status(400).json({ error: 'Order quantity must be a positive integer between 1 and 10,000 tonnes' });
      return;
    }

    const result = await orchestrator.orchestrateSalesOrder({
      customerId: customerId.trim(),
      materialId: materialId.trim(),
      quantityTonnes: Math.floor(qty),
      salesOrgCode: typeof salesOrgCode === 'string' ? salesOrgCode.trim() : undefined,
      distChannelCode: typeof distChannelCode === 'string' ? distChannelCode.trim() : undefined,
      divisionCode: typeof divisionCode === 'string' ? divisionCode.trim() : undefined
    });

    res.json({ success: true, order: result.order, loads: result.loads });
  } catch (err: any) {
    console.error('Order orchestration error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to orchestrate order' });
  }
});

// Get compliance documents for a load
app.get('/api/shipments/:loadId/documents', (req: Request, res: Response) => {
  const load = db.getShipmentByLoadId(req.params.loadId);
  if (!load) {
    res.status(404).json({ error: 'Shipment Load record not found' });
    return;
  }
  const order = db.getSalesOrderById(load.order_id);
  const customer = order ? db.getCustomerById(order.customer_id) : undefined;
  const material = order ? db.getMaterialById(order.material_id) : undefined;

  res.json({
    load,
    order,
    customer,
    material,
    documents: load.documents
  });
});

// Yard Operations: Advance truck stage
app.post('/api/yard/advance-truck', (req: Request, res: Response) => {
  const { loadId, nextStage } = req.body;
  if (!loadId || !nextStage) {
    res.status(400).json({ error: 'loadId and nextStage parameters are required' });
    return;
  }

  db.updateShipmentGateStage(loadId, nextStage);
  const load = db.getShipmentByLoadId(loadId);

  emitAgentEvent('yard:truck_advanced', {
    loadId,
    stage: nextStage,
    load
  });

  res.json({ success: true, load });
});

// Yard Operations: Simulate RFID Bottleneck (>40s delay)
app.post('/api/yard/simulate-bottleneck', (req: Request, res: Response) => {
  const { vehicleId } = req.body;
  if (!vehicleId) {
    res.status(400).json({ error: 'vehicleId is required' });
    return;
  }

  db.setVehicleBottleneck(vehicleId, true, 48500); // 48.5s reader latency
  const vehicle = db.getFleet().find(v => v.id === vehicleId);

  emitAgentEvent('yard:bottleneck_detected', {
    vehicleId,
    vehicleNo: vehicle?.vehicle_no,
    latencyMs: 48500,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, vehicle });
});

// Yard Operations: Auto-resolve bottleneck with TMS Agent QR Pass
app.post('/api/yard/resolve-bottleneck', async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.body;
    if (!vehicleId) {
      res.status(400).json({ error: 'vehicleId is required' });
      return;
    }

    const result = await orchestrator.resolveBottleneckWithQR(vehicleId);
    res.json({ success: true, token: result.token, load: result.load });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// SAP Ledger SQL Console Runner
app.post('/api/db/query', (req: Request, res: Response) => {
  const { sql } = req.body;
  if (!sql || typeof sql !== 'string') {
    res.status(400).json({ error: 'SQL query string is required' });
    return;
  }
  const result = db.executeSQL(sql);
  res.json(result);
});

// Reset database to initial seed state
app.post('/api/db/reset', (req: Request, res: Response) => {
  const seed = db.resetToSeed();
  emitAgentEvent('system:db_reset', { timestamp: new Date().toISOString() });
  res.json({ success: true, message: 'Database reset to baseline state', seed });
});

// Mount Vite in development, serve static SPA if built, or run as standalone Render API server
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');
  const indexHtmlPath = path.join(distPath, 'index.html');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(indexHtmlPath)) {
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(indexHtmlPath);
    });
  } else {
    // Standalone Render Backend Mode (when Frontend is hosted separately on Vercel)
    app.get('/', (req: Request, res: Response) => {
      res.json({
        status: 'online',
        service: 'NexusFlow SCM — Standalone Render Backend API & Socket.io Server (2025)',
        author: 'Yash Sharma',
        healthEndpoint: '/api/health',
        stateEndpoint: '/api/state',
        message: 'Connect your Vercel frontend using VITE_API_URL pointing to this Render service URL.'
      });
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[NexusFlow SCM] Autonomous Logistics Orchestrator listening on port ${PORT}`);
    console.log(`[Author] Yash Sharma - Architectural Logistics Research (2025)`);
  });
}

startServer();
