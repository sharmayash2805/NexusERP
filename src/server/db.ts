import fs from 'fs';
import path from 'path';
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
  DamageClaim
} from '../types/index.ts';

interface DatabaseSchema {
  users: User[];
  customers: Customer[];
  materials: Material[];
  vendors: Vendor[];
  transporters_fleet: TransporterFleet[];
  sales_orders: SalesOrder[];
  production_jobs: ProductionJob[];
  purchase_orders: PurchaseOrder[];
  shipments_loads: ShipmentLoad[];
  agent_audit_logs: AgentAuditLog[];
  damage_claims: DamageClaim[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'nexus_db.json');

const INITIAL_USERS: User[] = [
  {
    id: 'USR-01',
    name: 'Yash Sharma',
    email: 'admin@nexusflow.scm',
    username: 'admin',
    password: 'Admin@2025',
    role: 'PLANT_ADMIN',
    plant_unit: 'DCBL-RGP UNIT 01',
    title: 'Principal Systems Architect & Plant Logistics Head'
  },
  {
    id: 'USR-02',
    name: 'Rajesh Mohanty',
    email: 'do.officer@nexusflow.scm',
    username: 'do_officer',
    password: 'Officer@2025',
    role: 'DO_OFFICER',
    plant_unit: 'DCBL-RGP UNIT 01',
    title: 'Delivery Order (DO) & Commercial Clearance Officer'
  },
  {
    id: 'USR-03',
    name: 'Gurmeet Singh',
    email: 'fleet.transporter@nexusflow.scm',
    username: 'transporter',
    password: 'Fleet@2025',
    role: 'TRANSPORTER',
    plant_unit: 'DCBL-RGP UNIT 01',
    title: 'Kalinga Logistics Fleet Dispatcher & Yard Controller'
  }
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CUST-001',
    name: 'Eastern Builders Consortium Ltd',
    category: 'TRADE',
    tier1_sold_to: 'Eastern Builders Consortium - HQ Kolkata (Code 700012)',
    tier2_ship_to: 'Rourkela Sector-4 Hub Site (Code 769004)',
    tier3_unloading_point: 'Bay-3 Cement Silo Hopper, Steel Plant Peripheral',
    region_code: '1100', // East Region
    credit_limit: 15000000,
    available_credit: 12450000,
    gstin: '21AABCE8921R1ZZ'
  },
  {
    id: 'CUST-002',
    name: 'Dalmia Cuttack Central Depot',
    category: 'DEPOT',
    tier1_sold_to: 'Dalmia Cement Regional Logistics - Bhubaneswar Central',
    tier2_ship_to: 'Cuttack Khapuria Industrial Estate Depot #4',
    tier3_unloading_point: 'Covered Rail Siding Bay 1-A',
    region_code: '1100',
    credit_limit: 50000000,
    available_credit: 48000000,
    gstin: '21AABCD1000R1ZP'
  },
  {
    id: 'CUST-003',
    name: 'L&T Infrastructure (Biju Expressway Package 3)',
    category: 'INSTITUTIONAL',
    tier1_sold_to: 'Larsen & Toubro Ltd - Heavy Civil Infra Division',
    tier2_ship_to: 'Biju Expressway Camp Mile 142, Sambalpur',
    tier3_unloading_point: 'Batching Plant Silo Unit 2 (Concrete Paving Zone)',
    region_code: '1100',
    credit_limit: 30000000,
    available_credit: 21500000,
    gstin: '21AAACL0140P1ZT'
  },
  {
    id: 'CUST-004',
    name: 'Bengal Ocean Shipping & Export Corp',
    category: 'EXPORT',
    tier1_sold_to: 'Bengal Ocean Trade Linkages, Haldia Dock Office',
    tier2_ship_to: 'Mongla Port Terminal Berth #6 (In Transit to Bangladesh)',
    tier3_unloading_point: 'Bulk Clinker Vessel Hold #2',
    region_code: '1011', // Export Sales
    credit_limit: 25000000,
    available_credit: 18000000,
    gstin: '19AAECB4412E1ZQ'
  },
  {
    id: 'CUST-005',
    name: 'M/s Kalinga Trans-Logistics (Transporter as Customer)',
    category: 'TRANSPORTER',
    tier1_sold_to: 'Kalinga Logistics Corp (Carrier Ledger ID TRN-902)',
    tier2_ship_to: 'DCBL Rajgangpur Plant Security Gate 2 Salvage Yard',
    tier3_unloading_point: 'Transit Damage Inspection Bay',
    region_code: '1100',
    credit_limit: 2000000,
    available_credit: 1850000,
    gstin: '21AAACK9988L1Z9'
  }
];

const INITIAL_MATERIALS: Material[] = [
  // Finished Goods (FG - Outbound for Sale)
  {
    id: 'MAT-FG-01',
    code: 'FG-OPC53',
    name: 'OPC 53 Grade Cement',
    category: 'FG',
    current_stock_tonnes: 320,
    safety_threshold_tonnes: 200,
    unit_price: 5800,
    unit: 'Tonnes',
    description: 'High-strength Ordinary Portland Cement (80% Clinker, 15% Gypsum, 5% Additives)'
  },
  {
    id: 'MAT-FG-02',
    code: 'FG-PPC',
    name: 'PPC Cement (Portland Pozzolana)',
    category: 'FG',
    current_stock_tonnes: 280,
    safety_threshold_tonnes: 250,
    unit_price: 5200,
    unit: 'Tonnes',
    description: 'High durability fly-ash blended cement (65% Clinker, 30% Fly Ash, 5% Gypsum)'
  },
  {
    id: 'MAT-FG-03',
    code: 'FG-SPEC',
    name: 'Specialty Slag Cement',
    category: 'FG',
    current_stock_tonnes: 150,
    safety_threshold_tonnes: 100,
    unit_price: 7100,
    unit: 'Tonnes',
    description: 'Marine & aggressive chemical resistant cement (75% Clinker, 20% Slag, 5% Gypsum)'
  },
  // Semi-Finished Goods (SFG - Used in FG or sold to grinding units)
  {
    id: 'MAT-SFG-01',
    code: 'SFG-CLK',
    name: 'High Alumina Clinker',
    category: 'SFG',
    current_stock_tonnes: 450,
    safety_threshold_tonnes: 300,
    unit_price: 3400,
    unit: 'Tonnes',
    description: 'Rotary kiln nodular product. 1T Clinker requires 1.4T Limestone.'
  },
  {
    id: 'MAT-SFG-02',
    code: 'SFG-RML',
    name: 'Raw Meal (Homogenized)',
    category: 'SFG',
    current_stock_tonnes: 600,
    safety_threshold_tonnes: 400,
    unit_price: 1800,
    unit: 'Tonnes',
    description: 'Fine ground limestone & clay blend ready for preheater kiln'
  },
  {
    id: 'MAT-SFG-03',
    code: 'SFG-SLR',
    name: 'Slurry Mixture',
    category: 'SFG',
    current_stock_tonnes: 500,
    safety_threshold_tonnes: 300,
    unit_price: 1200,
    unit: 'Tonnes',
    description: 'Wet process mineral suspension'
  },
  // Raw Materials (Inbound Only - Not for Sale)
  {
    id: 'MAT-RAW-01',
    code: 'RAW-LST',
    name: 'High-Grade Limestone',
    category: 'RAW',
    current_stock_tonnes: 920,
    safety_threshold_tonnes: 500,
    unit_price: 650,
    unit: 'Tonnes',
    description: 'Crushed sedimentary rock >85% CaCO3 from captive Rajgangpur quarries'
  },
  {
    id: 'MAT-RAW-02',
    code: 'RAW-GYP',
    name: 'Mineral Gypsum (CaSO4·2H2O)',
    category: 'RAW',
    current_stock_tonnes: 180,
    safety_threshold_tonnes: 120,
    unit_price: 1450,
    unit: 'Tonnes',
    description: 'Retarder agent for regulating cement flash set'
  },
  {
    id: 'MAT-RAW-03',
    code: 'RAW-FLY',
    name: 'Processed Fly Ash (Class F)',
    category: 'RAW',
    current_stock_tonnes: 210,
    safety_threshold_tonnes: 180,
    unit_price: 480,
    unit: 'Tonnes',
    description: 'Siliceous byproduct sourced from NTPC Talcher super thermal station'
  }
];

const INITIAL_VENDORS: Vendor[] = [
  {
    id: 'VND-01',
    name: 'Rourkela Mineral Corridors Pvt Ltd',
    material_supplied: 'Limestone',
    lead_time_hours: 4,
    price_per_tonne: 640,
    reliability_score: 97,
    location: 'Kuarmunda Mines, Sundergarh'
  },
  {
    id: 'VND-02',
    name: 'NTPC Talcher Thermal Sourcing Grid',
    material_supplied: 'Fly Ash',
    lead_time_hours: 6,
    price_per_tonne: 460,
    reliability_score: 99,
    location: 'Talcher Power Corridor, Angul'
  },
  {
    id: 'VND-03',
    name: 'Paradip Port Chemical & Gypsum Corp',
    material_supplied: 'Gypsum',
    lead_time_hours: 8,
    price_per_tonne: 1420,
    reliability_score: 94,
    location: 'Paradip Port Mineral Terminal'
  },
  {
    id: 'VND-04',
    name: 'Sundargarh Allied Mining Co.',
    material_supplied: 'Limestone',
    lead_time_hours: 6,
    price_per_tonne: 670,
    reliability_score: 88,
    location: 'Lanjiberna Outcrop Block'
  }
];

const INITIAL_FLEET: TransporterFleet[] = [
  {
    id: 'FLT-001',
    transporter_name: 'Kalinga Logistics Express',
    vehicle_no: 'OD-14-AX-9921',
    rfid_tag: 'RFID-DCBL-8801',
    capacity_tonnes: 40,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 12
  },
  {
    id: 'FLT-002',
    transporter_name: 'Kalinga Logistics Express',
    vehicle_no: 'OD-14-BZ-4412',
    rfid_tag: 'RFID-DCBL-8802',
    capacity_tonnes: 40,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 18
  },
  {
    id: 'FLT-003',
    transporter_name: 'Utkal Heavy Haulers',
    vehicle_no: 'OD-09-E-7761',
    rfid_tag: 'RFID-DCBL-8803',
    capacity_tonnes: 50,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 15
  },
  {
    id: 'FLT-004',
    transporter_name: 'Mahanadi Freightlines',
    vehicle_no: 'OD-05-AA-1209',
    rfid_tag: 'RFID-DCBL-8804',
    capacity_tonnes: 20,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 22
  },
  {
    id: 'FLT-005',
    transporter_name: 'Kalinga Logistics Express',
    vehicle_no: 'OD-14-CC-3390',
    rfid_tag: 'RFID-DCBL-8805',
    capacity_tonnes: 40,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 14
  },
  {
    id: 'FLT-006',
    transporter_name: 'Utkal Heavy Haulers',
    vehicle_no: 'WB-29-C-1109',
    rfid_tag: 'RFID-DCBL-8806',
    capacity_tonnes: 50,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 16
  },
  {
    id: 'FLT-007',
    transporter_name: 'Eastern Interstate Carriers',
    vehicle_no: 'JH-05-BQ-5511',
    rfid_tag: 'RFID-DCBL-8807',
    capacity_tonnes: 40,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 19
  },
  {
    id: 'FLT-008',
    transporter_name: 'Mahanadi Freightlines',
    vehicle_no: 'OD-05-BC-8941',
    rfid_tag: 'RFID-DCBL-8808',
    capacity_tonnes: 20,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 15
  },
  {
    id: 'FLT-009',
    transporter_name: 'Kalinga Logistics Express',
    vehicle_no: 'OD-14-DD-9102',
    rfid_tag: 'RFID-DCBL-8809',
    capacity_tonnes: 40,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 17
  },
  {
    id: 'FLT-010',
    transporter_name: 'Utkal Heavy Haulers',
    vehicle_no: 'WB-29-F-7622',
    rfid_tag: 'RFID-DCBL-8810',
    capacity_tonnes: 50,
    status: 'AVAILABLE',
    current_gate_stage: 'YARDGATE_IN',
    rfid_latency_ms: 20
  }
];

const INITIAL_DAMAGE_CLAIMS: DamageClaim[] = [
  {
    id: 'CLM-FICO-001',
    claim_number: 'DCBL/FICO/TRN/2025/041',
    transporter_id: 'CUST-005',
    transporter_name: 'Kalinga Logistics Express',
    vehicle_no: 'OD-14-AX-9921',
    load_id: 'LOAD-RGP-2025-0004',
    damage_type: 'WET_BAGS',
    damaged_tonnes: 4.5,
    recovery_amount_inr: 26100,
    status: 'SETTLED_FICO',
    created_at: '2025-10-14T08:30:00.000Z'
  },
  {
    id: 'CLM-FICO-002',
    claim_number: 'DCBL/FICO/TRN/2025/042',
    transporter_id: 'CUST-005',
    transporter_name: 'Utkal Heavy Haulers',
    vehicle_no: 'OD-09-E-7761',
    load_id: 'LOAD-RGP-2025-0009',
    damage_type: 'BURST_IN_TRANSIT',
    damaged_tonnes: 2.0,
    recovery_amount_inr: 10400,
    status: 'RECOVERED_FROM_FREIGHT',
    created_at: '2025-10-16T11:45:00.000Z'
  }
];

const INITIAL_SALES_ORDERS: SalesOrder[] = [
  {
    id: 'ORD-2025-1001',
    order_code: 'SO-RGP-2025-001',
    customer_id: 'CUST-001',
    customer_name: 'Eastern Builders Consortium Ltd',
    material_id: 'MAT-FG-02',
    material_code: 'FG-PPC',
    material_name: 'PPC Cement (Portland Pozzolana)',
    quantity_tonnes: 120,
    sales_org_code: '1100',
    dist_channel_code: '10',
    division_code: '01',
    sales_area_composite: '1100-10-01',
    status: 'DISPATCHED',
    reserved_stock_tonnes: 120,
    deficit_tonnes: 0,
    total_value_inr: 624000,
    lifecycle_step: 'GPS Tracking & POD',
    created_at: '2025-10-15T09:15:00.000Z',
    loads_count: 3
  },
  {
    id: 'ORD-2025-1002',
    order_code: 'SO-RGP-2025-002',
    customer_id: 'CUST-003',
    customer_name: 'L&T Infrastructure (Biju Expressway Package 3)',
    material_id: 'MAT-FG-01',
    material_code: 'FG-OPC53',
    material_name: 'OPC 53 Grade Cement',
    quantity_tonnes: 160,
    sales_org_code: '1100',
    dist_channel_code: '20',
    division_code: '01',
    sales_area_composite: '1100-20-01',
    status: 'DISPATCHED',
    reserved_stock_tonnes: 160,
    deficit_tonnes: 0,
    total_value_inr: 928000,
    lifecycle_step: 'Gate Out',
    created_at: '2025-10-17T11:30:00.000Z',
    loads_count: 4
  },
  {
    id: 'ORD-2025-1003',
    order_code: 'SO-RGP-2025-003',
    customer_id: 'CUST-002',
    customer_name: 'Dalmia Cuttack Central Depot',
    material_id: 'MAT-FG-02',
    material_code: 'FG-PPC',
    material_name: 'PPC Cement (Portland Pozzolana)',
    quantity_tonnes: 200,
    sales_org_code: '1100',
    dist_channel_code: '10',
    division_code: '01',
    sales_area_composite: '1100-10-01',
    status: 'READY_FOR_DISPATCH',
    reserved_stock_tonnes: 200,
    deficit_tonnes: 0,
    total_value_inr: 1040000,
    lifecycle_step: 'Calling',
    created_at: '2025-10-18T07:45:00.000Z',
    loads_count: 5
  }
];

const INITIAL_PRODUCTION_JOBS: ProductionJob[] = [
  {
    id: 'PROD-2025-881',
    order_id: 'SO-RGP-2025-001',
    fg_material_id: 'MAT-FG-02',
    fg_material_name: 'PPC Cement (Portland Pozzolana)',
    target_quantity_tonnes: 120,
    clinker_required: 78,
    raw_materials_json: {
      limestone_tonnes: 109.2,
      gypsum_tonnes: 6,
      fly_ash_tonnes: 36,
      additives_tonnes: 0
    },
    status: 'COMPLETED',
    created_at: '2025-10-15T09:20:00.000Z',
    completed_at: '2025-10-15T12:00:00.000Z'
  },
  {
    id: 'PROD-2025-882',
    order_id: 'SO-RGP-2025-002',
    fg_material_id: 'MAT-FG-01',
    fg_material_name: 'OPC 53 Grade Cement',
    target_quantity_tonnes: 160,
    clinker_required: 128,
    raw_materials_json: {
      limestone_tonnes: 179.2,
      gypsum_tonnes: 24,
      fly_ash_tonnes: 0,
      additives_tonnes: 8
    },
    status: 'COMPLETED',
    created_at: '2025-10-17T11:35:00.000Z',
    completed_at: '2025-10-17T15:30:00.000Z'
  }
];

const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'PO-2025-4401',
    po_number: 'PO/DCBL/2025/089',
    vendor_id: 'VND-02',
    vendor_name: 'NTPC Talcher Thermal Sourcing Grid',
    raw_material_id: 'MAT-RAW-03',
    raw_material_name: 'Processed Fly Ash (Class F)',
    quantity_tonnes: 180,
    price_per_tonne: 460,
    total_cost: 82800,
    status: 'RECEIVED',
    lead_time_hours: 6,
    created_at: '2025-10-15T09:30:00.000Z'
  },
  {
    id: 'PO-2025-4402',
    po_number: 'PO/DCBL/2025/090',
    vendor_id: 'VND-03',
    vendor_name: 'Paradip Port Chemical & Gypsum Corp',
    raw_material_id: 'MAT-RAW-02',
    raw_material_name: 'Mineral Gypsum (CaSO4·2H2O)',
    quantity_tonnes: 60,
    price_per_tonne: 1420,
    total_cost: 85200,
    status: 'RECEIVED',
    lead_time_hours: 8,
    created_at: '2025-10-16T10:00:00.000Z'
  }
];

const INITIAL_SHIPMENT_LOADS: ShipmentLoad[] = [
  {
    id: 'LOAD-UUID-01',
    load_id: 'LOAD-RGP-2025-0101',
    order_id: 'ORD-2025-1001',
    order_code: 'SO-RGP-2025-001',
    vehicle_id: 'FLT-001',
    vehicle_no: 'OD-14-AX-9921',
    transporter_name: 'Kalinga Logistics Express',
    allocated_tonnes: 40,
    tare_weight: 14.2,
    gross_weight: 54.2,
    net_weight: 40.0,
    irn_hash: '7b8f9e01a23c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e',
    eway_bill_no: '211894028301',
    gate_status: 'GATE_OUT',
    rfid_latency_ms: 18,
    rfid_tag: 'RFID-DCBL-8801',
    created_at: '2025-10-15T13:00:00.000Z',
    documents: {
      invoice_number: 'INV/NF/RGP/2025/0101',
      invoice_date: '15/10/2025',
      hsn_code: '252329',
      taxable_value: 208000,
      gst_rate: 28,
      total_invoice_value: 266240,
      eway_bill_valid_until: '2025-10-18',
      qr_payload: '{"irn":"7b8f9e01a23c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e","ewb":"211894028301","veh":"OD-14-AX-9921"}'
    }
  },
  {
    id: 'LOAD-UUID-02',
    load_id: 'LOAD-RGP-2025-0102',
    order_id: 'ORD-2025-1001',
    order_code: 'SO-RGP-2025-001',
    vehicle_id: 'FLT-002',
    vehicle_no: 'OD-14-BZ-4412',
    transporter_name: 'Kalinga Logistics Express',
    allocated_tonnes: 40,
    tare_weight: 14.5,
    gross_weight: 54.5,
    net_weight: 40.0,
    irn_hash: '9a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b',
    eway_bill_no: '211894028302',
    gate_status: 'GROSS_WEIGHED',
    rfid_latency_ms: 15,
    rfid_tag: 'RFID-DCBL-8802',
    created_at: '2025-10-15T13:30:00.000Z',
    documents: {
      invoice_number: 'INV/NF/RGP/2025/0102',
      invoice_date: '15/10/2025',
      hsn_code: '252329',
      taxable_value: 208000,
      gst_rate: 28,
      total_invoice_value: 266240,
      eway_bill_valid_until: '2025-10-18',
      qr_payload: '{"irn":"9a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b","ewb":"211894028302","veh":"OD-14-BZ-4412"}'
    }
  },
  {
    id: 'LOAD-UUID-03',
    load_id: 'LOAD-RGP-2025-0103',
    order_id: 'ORD-2025-1001',
    order_code: 'SO-RGP-2025-001',
    vehicle_id: 'FLT-005',
    vehicle_no: 'OD-14-CC-3390',
    transporter_name: 'Kalinga Logistics Express',
    allocated_tonnes: 40,
    tare_weight: 13.9,
    gross_weight: 13.9,
    net_weight: 0.0,
    irn_hash: '1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d',
    eway_bill_no: '211894028303',
    gate_status: 'TARE_WEIGHED',
    rfid_latency_ms: 14,
    rfid_tag: 'RFID-DCBL-8805',
    created_at: '2025-10-15T14:00:00.000Z',
    documents: {
      invoice_number: 'INV/NF/RGP/2025/0103',
      invoice_date: '15/10/2025',
      hsn_code: '252329',
      taxable_value: 208000,
      gst_rate: 28,
      total_invoice_value: 266240,
      eway_bill_valid_until: '2025-10-18',
      qr_payload: '{"irn":"1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d","ewb":"211894028303","veh":"OD-14-CC-3390"}'
    }
  },
  {
    id: 'LOAD-UUID-04',
    load_id: 'LOAD-RGP-2025-0104',
    order_id: 'ORD-2025-1002',
    order_code: 'SO-RGP-2025-002',
    vehicle_id: 'FLT-003',
    vehicle_no: 'OD-09-E-7761',
    transporter_name: 'Utkal Heavy Haulers',
    allocated_tonnes: 50,
    tare_weight: 16.1,
    gross_weight: 66.1,
    net_weight: 50.0,
    irn_hash: '3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f',
    eway_bill_no: '211894028304',
    gate_status: 'LOADING',
    rfid_latency_ms: 19,
    rfid_tag: 'RFID-DCBL-8803',
    created_at: '2025-10-17T12:00:00.000Z',
    documents: {
      invoice_number: 'INV/NF/RGP/2025/0104',
      invoice_date: '17/10/2025',
      hsn_code: '252329',
      taxable_value: 290000,
      gst_rate: 28,
      total_invoice_value: 371200,
      eway_bill_valid_until: '2025-10-20',
      qr_payload: '{"irn":"3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f","ewb":"211894028304","veh":"OD-09-E-7761"}'
    }
  },
  {
    id: 'LOAD-UUID-05',
    load_id: 'LOAD-RGP-2025-0105',
    order_id: 'ORD-2025-1002',
    order_code: 'SO-RGP-2025-002',
    vehicle_id: 'FLT-006',
    vehicle_no: 'WB-29-C-1109',
    transporter_name: 'Utkal Heavy Haulers',
    allocated_tonnes: 50,
    tare_weight: 15.8,
    gross_weight: 15.8,
    net_weight: 0.0,
    irn_hash: '5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
    eway_bill_no: '211894028305',
    gate_status: 'YARDGATE_IN',
    rfid_latency_ms: 16,
    rfid_tag: 'RFID-DCBL-8806',
    created_at: '2025-10-17T12:15:00.000Z',
    documents: {
      invoice_number: 'INV/NF/RGP/2025/0105',
      invoice_date: '17/10/2025',
      hsn_code: '252329',
      taxable_value: 290000,
      gst_rate: 28,
      total_invoice_value: 371200,
      eway_bill_valid_until: '2025-10-20',
      qr_payload: '{"irn":"5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b","ewb":"211894028305","veh":"WB-29-C-1109"}'
    }
  }
];

const INITIAL_AUDIT_LOGS: AgentAuditLog[] = [
  {
    id: 'LOG-2025-001',
    order_id: 'SO-RGP-2025-001',
    agent_name: 'SD_AGENT',
    action_type: 'CREDIT_AND_AREA_RESOLUTION',
    thought_reasoning: 'Verified Eastern Builders Consortium available credit of Rs 1.24 Cr. Resolved composite sales area key 1100-10-01 (Rajgangpur East Region / Dealer / Cement). Sufficient Silo PPC stock confirmed.',
    tool_called: 'resolveSalesAreaCode',
    payload_json: { customer: 'CUST-001', salesArea: '1100-10-01', creditStatus: 'APPROVED' },
    timestamp: '2025-10-15T09:15:10.000Z'
  },
  {
    id: 'LOG-2025-002',
    order_id: 'SO-RGP-2025-001',
    agent_name: 'TMS_AGENT',
    action_type: 'DYNAMIC_ORDER_SPLITTING',
    thought_reasoning: 'Bulk demand 120T partitioned across 3 carrier bulkers (40T x 3) from Kalinga Logistics Express. Generated Load IDs LOAD-RGP-2025-0101 to 0103 with signed IRN hashes.',
    tool_called: 'splitBulkOrderIntoLoads',
    payload_json: { orderId: 'SO-RGP-2025-001', loadsAllocated: 3, totalTonnage: 120 },
    timestamp: '2025-10-15T09:16:00.000Z'
  },
  {
    id: 'LOG-2025-003',
    order_id: 'SO-RGP-2025-002',
    agent_name: 'SD_AGENT',
    action_type: 'CREDIT_AND_AREA_RESOLUTION',
    thought_reasoning: 'Validated Institutional Sales Area 1100-20-01 for L&T Infrastructure. Credit account balance Rs 2.15 Cr confirmed.',
    tool_called: 'validateCustomerCredit',
    payload_json: { customer: 'CUST-003', salesArea: '1100-20-01', creditStatus: 'APPROVED' },
    timestamp: '2025-10-17T11:30:15.000Z'
  },
  {
    id: 'LOG-2025-004',
    order_id: 'SO-RGP-2025-002',
    agent_name: 'TMS_AGENT',
    action_type: 'RFID_TAG_BINDING',
    thought_reasoning: 'Allocated 50T heavy bulkers FLT-003 (OD-09-E-7761) and FLT-006 (WB-29-C-1109) with automated E-Way Bill generation.',
    tool_called: 'autoGenerateLoadIDs',
    payload_json: { carrier: 'Utkal Heavy Haulers', capacityTonnes: 50, ewayPrefix: '21189402' },
    timestamp: '2025-10-17T11:31:00.000Z'
  }
];

class DatabaseStore {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        // Ensure initial sample data is populated if empty
        if (!parsed.sales_orders || parsed.sales_orders.length === 0) {
          return this.getSeedData();
        }
        return parsed;
      }
    } catch (err) {
      console.warn('Failed to load existing DB file, seeding fresh:', err);
    }

    return this.getSeedData();
  }

  public getSeedData(): DatabaseSchema {
    return {
      users: JSON.parse(JSON.stringify(INITIAL_USERS)),
      customers: JSON.parse(JSON.stringify(INITIAL_CUSTOMERS)),
      materials: JSON.parse(JSON.stringify(INITIAL_MATERIALS)),
      vendors: JSON.parse(JSON.stringify(INITIAL_VENDORS)),
      transporters_fleet: JSON.parse(JSON.stringify(INITIAL_FLEET)),
      sales_orders: JSON.parse(JSON.stringify(INITIAL_SALES_ORDERS)),
      production_jobs: JSON.parse(JSON.stringify(INITIAL_PRODUCTION_JOBS)),
      purchase_orders: JSON.parse(JSON.stringify(INITIAL_PURCHASE_ORDERS)),
      shipments_loads: JSON.parse(JSON.stringify(INITIAL_SHIPMENT_LOADS)),
      agent_audit_logs: JSON.parse(JSON.stringify(INITIAL_AUDIT_LOGS)),
      damage_claims: JSON.parse(JSON.stringify(INITIAL_DAMAGE_CLAIMS))
    };
  }

  public persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving db to disk:', err);
    }
  }

  public resetToSeed(): DatabaseSchema {
    this.data = this.getSeedData();
    this.persist();
    return this.data;
  }

  public getSampleDataInductionDetails() {
    return {
      timestamp_year: 2025,
      plant_unit: 'DCBL Rajgangpur Cement Works, Sundergarh, Odisha',
      induction_method: 'Deterministic Stoichiometric Seed + Realistic Enterprise Manifest',
      summary: 'The operational state is fully induced with authentic cement manufacturing and outbound logistics data modeled after Dalmia Cement Bharat Limited (Rajgangpur Unit).',
      entities: {
        users: {
          count: this.data.users.length,
          description: 'Three authenticated role personas with preconfigured credentials (Plant Logistics Head / Admin, DO Officer, Fleet Transporter).'
        },
        customers: {
          count: this.data.customers.length,
          categories: ['TRADE', 'DEPOT', 'INSTITUTIONAL', 'EXPORT', 'TRANSPORTER'],
          hierarchy: 'Strict 3-Tier Customer Master enforcing Tier 1 (Sold-To), Tier 2 (Ship-To), and Tier 3 (Unloading Bay).'
        },
        materials: {
          count: this.data.materials.length,
          finished_goods: 'OPC 53 Grade (80% Clinker, 15% Gypsum, 5% Additives), PPC (65% Clinker, 30% Fly Ash, 5% Gypsum), Specialty Slag Cement.',
          semi_finished: 'Rotary Kiln Clinker (stoichiometric 1.4T Limestone per 1T Clinker factor).',
          raw_materials: 'Captive Limestone, NTPC Talcher Fly Ash, Paradip Port Mineral Gypsum.'
        },
        fleet: {
          count: this.data.transporters_fleet.length,
          carriers: ['Kalinga Logistics Express', 'Utkal Heavy Haulers', 'Mahanadi Freightlines', 'Eastern Interstate Carriers'],
          capacities: '20T, 40T, and 50T cement bulkers with unique RFID UHF tags (RFID-DCBL-8801 to 8810).'
        },
        active_dispatches: {
          orders_count: this.data.sales_orders.length,
          loads_count: this.data.shipments_loads.length,
          compliance: 'Each load pre-induced with Government GST IRN (SHA-256 hash) and National NIC 12-digit E-Way Bill numbers stamped to 2025.'
        },
        cross_module_ledger: {
          purchase_orders_count: this.data.purchase_orders.length,
          production_jobs_count: this.data.production_jobs.length,
          fico_damage_claims_count: this.data.damage_claims.length,
          description: 'Tracks SAP MM procurement runs, PP raw feeding calculations, and FICO carrier damage debits.'
        }
      }
    };
  }


  // Getters
  public getUsers(): User[] { return this.data.users; }
  public getCustomers(): Customer[] { return this.data.customers; }
  public getMaterials(): Material[] { return this.data.materials; }
  public getVendors(): Vendor[] { return this.data.vendors; }
  public getFleet(): TransporterFleet[] { return this.data.transporters_fleet; }
  public getSalesOrders(): SalesOrder[] { return this.data.sales_orders; }
  public getProductionJobs(): ProductionJob[] { return this.data.production_jobs; }
  public getPurchaseOrders(): PurchaseOrder[] { return this.data.purchase_orders; }
  public getShipments(): ShipmentLoad[] { return this.data.shipments_loads; }
  public getAuditLogs(): AgentAuditLog[] { return this.data.agent_audit_logs; }
  public getDamageClaims(): DamageClaim[] { return this.data.damage_claims; }

  // Customer lookups
  public getCustomerById(id: string): Customer | undefined {
    return this.data.customers.find(c => c.id === id);
  }

  public updateCustomerCredit(id: string, newAvailable: number) {
    const cust = this.getCustomerById(id);
    if (cust) {
      cust.available_credit = Math.max(0, newAvailable);
      this.persist();
    }
  }

  // Materials
  public getMaterialById(id: string): Material | undefined {
    return this.data.materials.find(m => m.id === id);
  }

  public getMaterialByCode(code: string): Material | undefined {
    return this.data.materials.find(m => m.code === code);
  }

  public updateMaterialStock(id: string, deltaTonnes: number): Material | undefined {
    const mat = this.getMaterialById(id);
    if (mat) {
      mat.current_stock_tonnes = Math.max(0, Math.round((mat.current_stock_tonnes + deltaTonnes) * 100) / 100);
      this.persist();
      return mat;
    }
    return undefined;
  }

  // Sales Orders
  public createSalesOrder(order: SalesOrder): SalesOrder {
    this.data.sales_orders.unshift(order);
    this.persist();
    return order;
  }

  public getSalesOrderById(id: string): SalesOrder | undefined {
    return this.data.sales_orders.find(o => o.id === id);
  }

  public updateSalesOrderStatus(id: string, status: SalesOrder['status'], lifecycleStep?: string) {
    const o = this.getSalesOrderById(id);
    if (o) {
      o.status = status;
      if (lifecycleStep) o.lifecycle_step = lifecycleStep;
      this.persist();
    }
  }

  // Production Jobs
  public createProductionJob(job: ProductionJob): ProductionJob {
    this.data.production_jobs.unshift(job);
    this.persist();
    return job;
  }

  public updateProductionJobStatus(id: string, status: ProductionJob['status']) {
    const j = this.data.production_jobs.find(x => x.id === id);
    if (j) {
      j.status = status;
      if (status === 'COMPLETED') j.completed_at = new Date().toISOString();
      this.persist();
    }
  }

  // Purchase Orders
  public createPurchaseOrder(po: PurchaseOrder): PurchaseOrder {
    this.data.purchase_orders.unshift(po);
    this.persist();
    return po;
  }

  public updatePurchaseOrderStatus(id: string, status: PurchaseOrder['status']) {
    const p = this.data.purchase_orders.find(x => x.id === id);
    if (p) {
      p.status = status;
      this.persist();
    }
  }

  // Shipments & Loads
  public createShipmentLoad(load: ShipmentLoad): ShipmentLoad {
    this.data.shipments_loads.unshift(load);
    // update vehicle status
    const v = this.data.transporters_fleet.find(f => f.id === load.vehicle_id);
    if (v) {
      v.status = 'IN_PLANT';
      v.current_gate_stage = load.gate_status;
      v.current_load_id = load.load_id;
    }
    this.persist();
    return load;
  }

  public getShipmentByLoadId(loadId: string): ShipmentLoad | undefined {
    return this.data.shipments_loads.find(s => s.load_id === loadId);
  }

  public updateShipmentGateStage(loadId: string, stage: TransporterFleet['current_gate_stage']) {
    const load = this.getShipmentByLoadId(loadId);
    if (load) {
      load.gate_status = stage;
      const vehicle = this.data.transporters_fleet.find(v => v.id === load.vehicle_id);
      if (vehicle) {
        vehicle.current_gate_stage = stage;
        if (stage === 'GATE_OUT') {
          vehicle.status = 'IN_TRANSIT';
        }
      }
      this.persist();
    }
  }

  public setVehicleBottleneck(vehicleId: string, flag: boolean, latencyMs = 48500) {
    const v = this.data.transporters_fleet.find(f => f.id === vehicleId);
    if (v) {
      v.bottleneck_flag = flag;
      v.rfid_latency_ms = flag ? latencyMs : 16;
      if (v.current_load_id) {
        const s = this.getShipmentByLoadId(v.current_load_id);
        if (s) {
          s.rfid_latency_ms = v.rfid_latency_ms;
        }
      }
      this.persist();
    }
  }

  public setVehicleQRPackBypass(vehicleId: string, qrToken: string) {
    const v = this.data.transporters_fleet.find(f => f.id === vehicleId);
    if (v) {
      v.qr_pass_issued = true;
      v.bottleneck_flag = false;
      v.rfid_latency_ms = 45; // resolved
      if (v.current_load_id) {
        const s = this.getShipmentByLoadId(v.current_load_id);
        if (s) {
          s.qr_bypass_token = qrToken;
          s.rfid_latency_ms = 45;
        }
      }
      this.persist();
    }
  }

  // Audit Logs
  public addAuditLog(log: Omit<AgentAuditLog, 'id' | 'timestamp'>): AgentAuditLog {
    const fullLog: AgentAuditLog = {
      ...log,
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString()
    };
    this.data.agent_audit_logs.unshift(fullLog);
    // keep maximum 200 logs
    if (this.data.agent_audit_logs.length > 200) {
      this.data.agent_audit_logs.pop();
    }
    this.persist();
    return fullLog;
  }

  // Safe SQL Runner for interactive SAP Ledger
  public executeSQL(sqlRaw: string): { columns: string[]; rows: any[]; count: number; error?: string } {
    try {
      const sql = sqlRaw.trim().replace(/;$/, '');
      const match = sql.match(/SELECT\s+(.+?)\s+FROM\s+([a-zA-Z0-9_]+)(\s+WHERE\s+(.+?))?(\s+ORDER\s+BY\s+(.+?))?(\s+LIMIT\s+(\d+))?$/i);
      
      if (!match) {
        // Return informative message or fallback
        const tableMatch = sql.match(/FROM\s+([a-zA-Z0-9_]+)/i);
        const tableName = tableMatch ? tableMatch[1].toLowerCase() : 'materials';
        const dataArr: any[] = (this.data as any)[tableName] || [];
        const cols = dataArr.length > 0 ? Object.keys(dataArr[0]) : ['id', 'status'];
        return {
          columns: cols,
          rows: dataArr.slice(0, 50),
          count: dataArr.length
        };
      }

      const [, colsStr, rawTable, , whereClause, , , , limitStr] = match;
      const tableName = rawTable.toLowerCase();
      let records: any[] = (this.data as any)[tableName];

      if (!records) {
        return {
          columns: ['error'],
          rows: [{ error: `Table '${rawTable}' not found in NexusERP schema.` }],
          count: 0,
          error: `Table '${rawTable}' does not exist.`
        };
      }

      // Simple filter evaluation
      if (whereClause) {
        const parts = whereClause.split(/\s+AND\s+/i);
        records = records.filter(item => {
          return parts.every(part => {
            const eqMatch = part.match(/([a-zA-Z0-9_]+)\s*(=|!=|>|<|LIKE)\s*['"]?([^'"]+)['"]?/i);
            if (!eqMatch) return true;
            const [, col, op, val] = eqMatch;
            const itemVal = item[col];
            if (op === '=') return String(itemVal).toLowerCase() === val.toLowerCase();
            if (op === '!=') return String(itemVal).toLowerCase() !== val.toLowerCase();
            if (op === '>') return Number(itemVal) > Number(val);
            if (op === '<') return Number(itemVal) < Number(val);
            if (op === 'LIKE') return String(itemVal).toLowerCase().includes(val.toLowerCase().replace(/%/g, ''));
            return true;
          });
        });
      }

      if (limitStr) {
        records = records.slice(0, parseInt(limitStr, 10));
      } else {
        records = records.slice(0, 100);
      }

      const columns = colsStr.trim() === '*' 
        ? (records.length > 0 ? Object.keys(records[0]) : ['id'])
        : colsStr.split(',').map(s => s.trim());

      return {
        columns,
        rows: records,
        count: records.length
      };
    } catch (err: any) {
      return {
        columns: ['error'],
        rows: [{ error: err.message }],
        count: 0,
        error: err.message
      };
    }
  }
}

export const db = new DatabaseStore();
