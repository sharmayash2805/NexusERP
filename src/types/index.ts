/**
 * Domain-specific types and schemas for NexusERP
 * Dalmia Cement Bharat Limited (DCBL), Rajgangpur Unit
 */

export type UserRole = 'PLANT_ADMIN' | 'DO_OFFICER' | 'TRANSPORTER';

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  password?: string;
  role: UserRole;
  plant_unit: string;
  title?: string;
}

export type CustomerCategory = 'TRADE' | 'DEPOT' | 'INSTITUTIONAL' | 'EXPORT' | 'TRANSPORTER';

export interface Customer {
  id: string;
  name: string;
  category: CustomerCategory;
  tier1_sold_to: string;
  tier2_ship_to: string;
  tier3_unloading_point: string;
  region_code: string;
  credit_limit: number;
  available_credit: number;
  gstin: string;
}

export type MaterialCategory = 'FG' | 'SFG' | 'RAW';

export interface Material {
  id: string;
  code: string;
  name: string;
  category: MaterialCategory;
  current_stock_tonnes: number;
  safety_threshold_tonnes: number;
  unit_price: number;
  unit: string;
  description?: string;
}

export interface Vendor {
  id: string;
  name: string;
  material_supplied: string; // e.g., 'Limestone', 'Gypsum', 'Fly Ash'
  lead_time_hours: number;
  price_per_tonne: number;
  reliability_score: number; // 0-100
  location: string;
}

export type VehicleStatus = 'AVAILABLE' | 'ASSIGNED' | 'IN_PLANT' | 'IN_TRANSIT';
export type GateStage = 'YARDGATE_IN' | 'TARE_WEIGHED' | 'LOADING' | 'GROSS_WEIGHED' | 'GATE_OUT';

export interface TransporterFleet {
  id: string;
  transporter_name: string;
  vehicle_no: string;
  rfid_tag: string;
  capacity_tonnes: number; // 20, 40, 50
  status: VehicleStatus;
  current_gate_stage: GateStage;
  current_load_id?: string;
  rfid_latency_ms?: number;
  bottleneck_flag?: boolean;
  qr_pass_issued?: boolean;
}

export type OrderStatus = 'PENDING' | 'STOCK_RESERVED' | 'IN_PRODUCTION' | 'READY_FOR_DISPATCH' | 'DISPATCHED';

export interface SalesAreaCode {
  sales_org_code: string; // e.g. '1100' (East Region)
  dist_channel_code: string; // e.g. '10' (Dealer/Retail)
  division_code: string; // e.g. '01' (Cement)
  composite: string; // e.g. '1100-10-01'
}

export interface SalesOrder {
  id: string;
  order_code: string;
  customer_id: string;
  customer_name?: string;
  material_id: string;
  material_code?: string;
  material_name?: string;
  quantity_tonnes: number;
  sales_org_code: string;
  dist_channel_code: string;
  division_code: string;
  sales_area_composite: string;
  status: OrderStatus;
  reserved_stock_tonnes: number;
  deficit_tonnes: number;
  total_value_inr: number;
  lifecycle_step: string;
  created_at: string;
  loads_count?: number;
}

export interface ProductionJob {
  id: string;
  order_id: string;
  fg_material_id: string;
  fg_material_name?: string;
  target_quantity_tonnes: number;
  clinker_required: number;
  raw_materials_json: {
    limestone_tonnes: number;
    gypsum_tonnes: number;
    fly_ash_tonnes: number;
    additives_tonnes?: number;
  };
  status: 'SCHEDULED' | 'RAW_PROCUREMENT' | 'MILLING' | 'COMPLETED';
  created_at: string;
  completed_at?: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  vendor_id: string;
  vendor_name?: string;
  raw_material_id: string;
  raw_material_name?: string;
  quantity_tonnes: number;
  price_per_tonne: number;
  total_cost: number;
  status: 'REQUISITIONED' | 'ORDERED' | 'RECEIVED';
  lead_time_hours: number;
  created_at: string;
}

export interface ShipmentLoad {
  id: string;
  load_id: string; // e.g. LOAD-RGP-2025-XXXX
  order_id: string;
  order_code?: string;
  vehicle_id: string;
  vehicle_no?: string;
  transporter_name?: string;
  allocated_tonnes: number;
  tare_weight: number;
  gross_weight: number;
  net_weight: number;
  irn_hash: string;
  eway_bill_no: string;
  gate_status: GateStage;
  rfid_latency_ms: number;
  rfid_tag: string;
  qr_bypass_token?: string;
  created_at: string;
  documents?: {
    invoice_number: string;
    invoice_date: string;
    hsn_code: string;
    taxable_value: number;
    gst_rate: number;
    total_invoice_value: number;
    eway_bill_valid_until: string;
    qr_payload: string;
  };
}

export type AgentName = 'SD_AGENT' | 'PP_AGENT' | 'MM_AGENT' | 'TMS_AGENT';

export interface AgentAuditLog {
  id: string;
  order_id: string;
  agent_name: AgentName;
  action_type: string;
  thought_reasoning: string;
  tool_called: string;
  payload_json: any;
  timestamp: string;
}

export interface DamageClaim {
  id: string;
  claim_number: string;
  transporter_id: string;
  transporter_name: string;
  vehicle_no: string;
  load_id: string;
  damage_type: 'WET_BAGS' | 'BURST_IN_TRANSIT' | 'CONTAMINATION' | 'SHORTAGE';
  damaged_tonnes: number;
  recovery_amount_inr: number;
  status: 'SETTLED_FICO' | 'UNDER_REVIEW' | 'RECOVERED_FROM_FREIGHT';
  created_at: string;
}

export const LIFECYCLE_STEPS = [
  'Tender of Delivery',
  'Bidding',
  'Tagging',
  'Shipment Creation',
  'Load ID Generation',
  'Calling',
  'Gate IN',
  'Tare Weight',
  'Loading',
  'Gross Weight',
  'Invoice Generation',
  'IRN Generation',
  'E-Way Bill Generation',
  'Gate Out',
  'GPS Tracking & POD'
] as const;

export type LifecycleStep = typeof LIFECYCLE_STEPS[number];
