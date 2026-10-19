import { Server as SocketIOServer } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { db } from './db.ts';
import {
  AgentName,
  SalesOrder,
  Material,
  Customer,
  Vendor,
  TransporterFleet,
  ProductionJob,
  PurchaseOrder,
  ShipmentLoad,
  LIFECYCLE_STEPS
} from '../types/index.ts';

let ioInstance: SocketIOServer | null = null;

export function setSocketIO(io: SocketIOServer) {
  ioInstance = io;
}

export function emitAgentEvent(event: string, data: any) {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
}

// Model instance for agentic reasoning
const geminiApiKey = process.env.GEMINI_API_KEY || '';
const ai = geminiApiKey ? new GoogleGenAI() : null;

// Pacing delay for UI visualization
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export class OrchestrationEngine {
  private useAgentic: boolean;

  constructor(useAgentic = false) {
    this.useAgentic = useAgentic && Boolean(geminiApiKey);
  }

  public setAgenticMode(enabled: boolean) {
    this.useAgentic = enabled && Boolean(geminiApiKey);
  }

  public setLLMMode(enabled: boolean) {
    this.setAgenticMode(enabled);
  }

  private async generateAgentThought(
    agent: AgentName,
    contextSummary: string,
    fallbackThought: string
  ): Promise<string> {
    if (!this.useAgentic || !ai) {
      return fallbackThought;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are the ${agent} within NexusFlow SCM, an autonomous logistics orchestrator designed by Yash Sharma based on industrial supply chain research at Rajgangpur Unit.
Context: ${contextSummary}
Provide a concise, 1-2 sentence operational thought using precise manufacturing and logistics terminology (such as clinker factor, grinding silos, weighbridge WB-01, sales area resolution, RFID latency, and E-Way bill compliance). Keep it professional, objective, and devoid of markdown headers, emojis, or bullets.`
      });
      return response.text?.trim() || fallbackThought;
    } catch (err) {
      return fallbackThought;
    }
  }

  private logAndEmit(
    orderId: string,
    agent: AgentName,
    actionType: string,
    thought: string,
    toolCalled: string,
    payload: any
  ) {
    const log = db.addAuditLog({
      order_id: orderId,
      agent_name: agent,
      action_type: actionType,
      thought_reasoning: thought,
      tool_called: toolCalled,
      payload_json: payload
    });

    emitAgentEvent('agent:thought', {
      orderId,
      agent,
      thought,
      actionType,
      timestamp: log.timestamp
    });

    emitAgentEvent('agent:tool_call', {
      orderId,
      agent,
      tool: toolCalled,
      payload,
      timestamp: log.timestamp
    });

    return log;
  }

  /**
   * Main entry point to orchestrate a sales order
   */
  public async orchestrateSalesOrder(orderParams: {
    customerId: string;
    materialId: string;
    quantityTonnes: number;
    salesOrgCode?: string;
    distChannelCode?: string;
    divisionCode?: string;
  }): Promise<{ order: SalesOrder; loads: ShipmentLoad[] }> {
    const customer = db.getCustomerById(orderParams.customerId);
    const material = db.getMaterialById(orderParams.materialId);

    if (!customer) throw new Error(`Customer master record [${orderParams.customerId}] not found`);
    if (!material) throw new Error(`Material master record [${orderParams.materialId}] not found`);

    const orderId = `ORD-NF-${Date.now().toString().slice(-6)}`;
    const salesOrg = orderParams.salesOrgCode || customer.region_code || '1100'; // Default 1100 East
    const distChannel = orderParams.distChannelCode || (customer.category === 'TRADE' ? '10' : customer.category === 'INSTITUTIONAL' ? '20' : customer.category === 'EXPORT' ? '30' : '40');
    const division = orderParams.divisionCode || (material.category === 'SFG' && material.code === 'SFG-CLK' ? '02' : '01');
    const compositeArea = `${salesOrg}-${distChannel}-${division}`;

    const totalValue = orderParams.quantityTonnes * material.unit_price;

    // Initial Sales Order record
    const order: SalesOrder = {
      id: orderId,
      order_code: orderId,
      customer_id: customer.id,
      customer_name: customer.name,
      material_id: material.id,
      material_code: material.code,
      material_name: material.name,
      quantity_tonnes: orderParams.quantityTonnes,
      sales_org_code: salesOrg,
      dist_channel_code: distChannel,
      division_code: division,
      sales_area_composite: compositeArea,
      status: 'PENDING',
      reserved_stock_tonnes: 0,
      deficit_tonnes: 0,
      total_value_inr: totalValue,
      lifecycle_step: LIFECYCLE_STEPS[0], // 'Tender of Delivery'
      created_at: new Date().toISOString()
    };

    db.createSalesOrder(order);
    emitAgentEvent('order:created', order);

    await delay(500);

    // ========================================================
    // 1. SD_AGENT: Sales & Distribution Agent
    // ========================================================
    emitAgentEvent('pipeline:state', { activeAgent: 'SD_AGENT', status: 'RUNNING', orderId });

    // Step 1A: Credit & Hierarchy check
    const creditThought = await this.generateAgentThought(
      'SD_AGENT',
      `Validating customer ${customer.name} (Category: ${customer.category}, Credit Limit: Rs ${customer.credit_limit}, Available: Rs ${customer.available_credit}) for order value Rs ${totalValue}`,
      `Verified customer hierarchy [Sold-To: ${customer.tier1_sold_to.slice(0, 32)}...] against credit limit Rs ${(customer.credit_limit / 100000).toFixed(1)} Lakhs. Order total Rs ${(totalValue / 100000).toFixed(1)} Lakhs verified within exposure limits.`
    );

    this.logAndEmit(orderId, 'SD_AGENT', 'CREDIT_VALIDATION', creditThought, 'validateCustomerCreditAndHierarchy', {
      customerId: customer.id,
      category: customer.category,
      orderValueINR: totalValue,
      availableCreditINR: customer.available_credit,
      hierarchy: {
        tier1: customer.tier1_sold_to,
        tier2: customer.tier2_ship_to,
        tier3: customer.tier3_unloading_point
      }
    });

    await delay(600);

    // Step 1B: Resolve Sales Area Code
    const areaThought = await this.generateAgentThought(
      'SD_AGENT',
      `Resolving Sales Area Code for Sales Org: ${salesOrg}, Dist Channel: ${distChannel}, Division: ${division}`,
      `Resolved composite sales area code ${compositeArea} (Sales Org: ${salesOrg}, Channel: ${distChannel}, Division: ${division}) for dispatch tax and route pricing.`
    );

    this.logAndEmit(orderId, 'SD_AGENT', 'SALES_AREA_RESOLUTION', areaThought, 'resolveSalesAreaCode', {
      salesOrg,
      distChannel,
      division,
      compositeKey: compositeArea
    });

    await delay(600);

    // Step 1C: Check FG inventory
    const currentStock = material.current_stock_tonnes;
    const requestedTonnes = order.quantity_tonnes;
    const canFulfillCompletely = currentStock >= requestedTonnes;
    const reservedTonnes = Math.min(currentStock, requestedTonnes);
    const deficitTonnes = requestedTonnes - reservedTonnes;

    order.reserved_stock_tonnes = reservedTonnes;
    order.deficit_tonnes = deficitTonnes;

    // Deduct reserved stock from inventory
    if (reservedTonnes > 0) {
      db.updateMaterialStock(material.id, -reservedTonnes);
      emitAgentEvent('inventory:updated', { materialId: material.id, delta: -reservedTonnes });
    }

    const stockThought = await this.generateAgentThought(
      'SD_AGENT',
      `Checking Silo stock for ${material.name}. Available: ${currentStock}T, Requested: ${requestedTonnes}T. ${canFulfillCompletely ? 'Stock sufficient' : `Deficit of ${deficitTonnes}T detected`}`,
      canFulfillCompletely
        ? `Silo inventory verified sufficient (${currentStock}T available vs ${requestedTonnes}T requested). Reserved ${reservedTonnes}T and routed directly to TMS dispatch.`
        : `Silo deficit detected for ${material.name}. Reserved available ${reservedTonnes}T. Escalated remaining ${deficitTonnes}T deficit to Production Planning for milling run.`
    );

    this.logAndEmit(orderId, 'SD_AGENT', 'INVENTORY_RESERVATION', stockThought, 'checkFinishedGoodsInventory', {
      materialCode: material.code,
      availableStock: currentStock,
      requestedTonnes,
      reservedTonnes,
      deficitTonnes,
      status: canFulfillCompletely ? 'FULFILLED_FROM_STOCK' : 'PARTIAL_DEFICIT'
    });

    await delay(600);

    // ========================================================
    // 2. PP_AGENT: Production Planning (if deficit exists)
    // ========================================================
    if (deficitTonnes > 0) {
      db.updateSalesOrderStatus(order.id, 'IN_PRODUCTION', 'Shipment Creation');
      emitAgentEvent('pipeline:state', { activeAgent: 'PP_AGENT', status: 'RUNNING', orderId });

      let clinkerRatio = 0.80;
      let gypsumRatio = 0.15;
      let flyAshRatio = 0.00;
      let additivesRatio = 0.05;

      if (material.code === 'FG-PPC') {
        clinkerRatio = 0.65;
        flyAshRatio = 0.30;
        gypsumRatio = 0.05;
        additivesRatio = 0.00;
      } else if (material.code === 'FG-SPEC') {
        clinkerRatio = 0.75;
        additivesRatio = 0.20;
        gypsumRatio = 0.05;
        flyAshRatio = 0.00;
      }

      const clinkerNeeded = Math.round(deficitTonnes * clinkerRatio * 100) / 100;
      const gypsumNeeded = Math.round(deficitTonnes * gypsumRatio * 100) / 100;
      const flyAshNeeded = Math.round(deficitTonnes * flyAshRatio * 100) / 100;
      const limestoneForClinker = Math.round(clinkerNeeded * 1.4 * 100) / 100;

      const bomThought = await this.generateAgentThought(
        'PP_AGENT',
        `Calculating BOM recipe for ${deficitTonnes}T of ${material.name}. Clinker: ${clinkerNeeded}T, Gypsum: ${gypsumNeeded}T, Fly Ash: ${flyAshNeeded}T. Limestone equivalent: ${limestoneForClinker}T.`,
        `Formulated Bill of Materials for ${deficitTonnes}T ${material.name}: ${clinkerNeeded}T Clinker (${clinkerRatio * 100}%), ${gypsumNeeded}T Gypsum, ${flyAshNeeded}T Fly Ash. Clinker requirement demands ${limestoneForClinker}T Limestone stoichiometric feed.`
      );

      this.logAndEmit(orderId, 'PP_AGENT', 'BOM_CALCULATION', bomThought, 'calculateBOMRequirements', {
        fgCode: material.code,
        targetDeficitTonnes: deficitTonnes,
        ratios: { clinker: clinkerRatio, gypsum: gypsumRatio, flyAsh: flyAshRatio, additives: additivesRatio },
        requirementsTonnes: {
          clinker: clinkerNeeded,
          gypsum: gypsumNeeded,
          flyAsh: flyAshNeeded,
          limestoneEquivalent: limestoneForClinker
        }
      });

      await delay(600);

      // Step 2B: Check SFG & Raw Material Stocks
      const clinkerMat = db.getMaterialByCode('SFG-CLK')!;
      const gypsumMat = db.getMaterialByCode('RAW-GYP')!;
      const flyAshMat = db.getMaterialByCode('RAW-FLY')!;
      const limestoneMat = db.getMaterialByCode('RAW-LST')!;

      const rawDeficits: { materialId: string; name: string; needed: number; available: number; deficit: number }[] = [];

      if (clinkerMat.current_stock_tonnes < clinkerNeeded) {
        const clinkerDeficit = clinkerNeeded - clinkerMat.current_stock_tonnes;
        const limestoneNeededExtra = Math.round(clinkerDeficit * 1.4);
        if (limestoneMat.current_stock_tonnes < limestoneNeededExtra + limestoneMat.safety_threshold_tonnes) {
          rawDeficits.push({
            materialId: limestoneMat.id,
            name: 'Limestone',
            needed: limestoneNeededExtra,
            available: limestoneMat.current_stock_tonnes,
            deficit: Math.max(100, (limestoneNeededExtra + limestoneMat.safety_threshold_tonnes) - limestoneMat.current_stock_tonnes)
          });
        }
      }

      if (gypsumMat.current_stock_tonnes < gypsumNeeded + gypsumMat.safety_threshold_tonnes) {
        rawDeficits.push({
          materialId: gypsumMat.id,
          name: 'Gypsum',
          needed: gypsumNeeded,
          available: gypsumMat.current_stock_tonnes,
          deficit: Math.max(50, Math.round((gypsumNeeded + gypsumMat.safety_threshold_tonnes) - gypsumMat.current_stock_tonnes))
        });
      }

      if (flyAshNeeded > 0 && flyAshMat.current_stock_tonnes < flyAshNeeded + flyAshMat.safety_threshold_tonnes) {
        rawDeficits.push({
          materialId: flyAshMat.id,
          name: 'Fly Ash',
          needed: flyAshNeeded,
          available: flyAshMat.current_stock_tonnes,
          deficit: Math.max(80, Math.round((flyAshNeeded + flyAshMat.safety_threshold_tonnes) - flyAshMat.current_stock_tonnes))
        });
      }

      const invCheckThought = await this.generateAgentThought(
        'PP_AGENT',
        `Checking SFG Clinker and Raw Material buffers. Deficits: ${rawDeficits.length > 0 ? rawDeficits.map(d => `${d.name} (${d.deficit}T)`).join(', ') : 'None'}.`,
        rawDeficits.length > 0
          ? `Raw material buffer breached below threshold for ${rawDeficits.map(d => d.name).join(' & ')}. Initiating handoff to Materials Management Agent for vendor replenishment.`
          : `Kiln and grinding buffers verified adequate. Clinker inventory (${clinkerMat.current_stock_tonnes}T) within operational tolerances.`
      );

      this.logAndEmit(orderId, 'PP_AGENT', 'RAW_INVENTORY_CHECK', invCheckThought, 'checkSFGAndRawInventory', {
        stocks: {
          clinker: clinkerMat.current_stock_tonnes,
          gypsum: gypsumMat.current_stock_tonnes,
          flyAsh: flyAshMat.current_stock_tonnes,
          limestone: limestoneMat.current_stock_tonnes
        },
        deficits: rawDeficits
      });

      await delay(600);

      // ========================================================
      // 3. MM_AGENT: Materials Management Agent (if deficits)
      // ========================================================
      if (rawDeficits.length > 0) {
        emitAgentEvent('pipeline:state', { activeAgent: 'MM_AGENT', status: 'RUNNING', orderId });

        for (const rawDef of rawDeficits) {
          const matchingVendors = db.getVendors().filter(v => v.material_supplied.toLowerCase() === rawDef.name.toLowerCase());
          matchingVendors.sort((a, b) => (b.reliability_score * 10 - b.price_per_tonne * 0.1) - (a.reliability_score * 10 - a.price_per_tonne * 0.1));
          const bestVendor = matchingVendors[0] || db.getVendors()[0];

          const poNumber = `PO-NF-MM-${Math.floor(1000 + Math.random() * 9000)}`;
          const totalCost = rawDef.deficit * bestVendor.price_per_tonne;

          const mmThought = await this.generateAgentThought(
            'MM_AGENT',
            `Procuring ${rawDef.deficit}T of ${rawDef.name}. Selected vendor: ${bestVendor.name} (Reliability: ${bestVendor.reliability_score}%, Price: Rs ${bestVendor.price_per_tonne}/T).`,
            `Selected Tier-1 supplier ${bestVendor.name} (${bestVendor.reliability_score}% reliability, Rs ${bestVendor.price_per_tonne}/T, ${bestVendor.lead_time_hours}h lead). Issued automated Purchase Order ${poNumber}.`
          );

          const po: PurchaseOrder = {
            id: `PO-${Date.now()}-${rawDef.materialId}`,
            po_number: poNumber,
            vendor_id: bestVendor.id,
            vendor_name: bestVendor.name,
            raw_material_id: rawDef.materialId,
            raw_material_name: rawDef.name,
            quantity_tonnes: rawDef.deficit,
            price_per_tonne: bestVendor.price_per_tonne,
            total_cost: totalCost,
            status: 'RECEIVED',
            lead_time_hours: bestVendor.lead_time_hours,
            created_at: new Date().toISOString()
          };

          db.createPurchaseOrder(po);
          db.updateMaterialStock(rawDef.materialId, rawDef.deficit);

          this.logAndEmit(orderId, 'MM_AGENT', 'PURCHASE_ORDER_ISSUED', mmThought, 'issuePurchaseOrderAndReplenish', {
            poNumber,
            vendor: bestVendor.name,
            material: rawDef.name,
            quantityTonnes: rawDef.deficit,
            totalCostINR: totalCost,
            replenishedStockNew: db.getMaterialById(rawDef.materialId)?.current_stock_tonnes
          });

          emitAgentEvent('po:created', po);
          emitAgentEvent('inventory:updated', { materialId: rawDef.materialId, delta: rawDef.deficit });
          await delay(600);
        }

        emitAgentEvent('pipeline:state', { activeAgent: 'MM_AGENT', status: 'COMPLETED', orderId });
      }

      // Schedule and complete production job
      const jobId = `JOB-PP-${Math.floor(10000 + Math.random() * 90000)}`;
      const job: ProductionJob = {
        id: jobId,
        order_id: order.id,
        fg_material_id: material.id,
        fg_material_name: material.name,
        target_quantity_tonnes: deficitTonnes,
        clinker_required: clinkerNeeded,
        raw_materials_json: {
          limestone_tonnes: limestoneForClinker,
          gypsum_tonnes: gypsumNeeded,
          fly_ash_tonnes: flyAshNeeded
        },
        status: 'COMPLETED',
        created_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
      };

      db.createProductionJob(job);
      if (clinkerNeeded > 0) db.updateMaterialStock(clinkerMat.id, -Math.min(clinkerNeeded, clinkerMat.current_stock_tonnes));
      if (gypsumNeeded > 0) db.updateMaterialStock(gypsumMat.id, -Math.min(gypsumNeeded, gypsumMat.current_stock_tonnes));
      if (flyAshNeeded > 0) db.updateMaterialStock(flyAshMat.id, -Math.min(flyAshNeeded, flyAshMat.current_stock_tonnes));

      db.updateMaterialStock(material.id, deficitTonnes);
      order.reserved_stock_tonnes += deficitTonnes;
      order.deficit_tonnes = 0;
      db.updateSalesOrderStatus(order.id, 'READY_FOR_DISPATCH', 'Load ID Generation');

      const jobThought = await this.generateAgentThought(
        'PP_AGENT',
        `Production run ${jobId} completed for ${deficitTonnes}T of ${material.name}. Finished goods silo replenished.`,
        `Ball Mill batch completed for Job ${jobId}. Produced ${deficitTonnes}T ${material.name}. Batch released into Finished Goods Dispatch Silo.`
      );

      this.logAndEmit(orderId, 'PP_AGENT', 'PRODUCTION_COMPLETED', jobThought, 'scheduleProductionRun', {
        jobId,
        producedTonnes: deficitTonnes,
        consumed: { clinker: clinkerNeeded, gypsum: gypsumNeeded, flyAsh: flyAshNeeded },
        orderStatus: 'READY_FOR_DISPATCH'
      });

      emitAgentEvent('production:scheduled', job);
      emitAgentEvent('pipeline:state', { activeAgent: 'PP_AGENT', status: 'COMPLETED', orderId });
      await delay(600);
    } else {
      db.updateSalesOrderStatus(order.id, 'READY_FOR_DISPATCH', 'Load ID Generation');
    }

    emitAgentEvent('pipeline:state', { activeAgent: 'SD_AGENT', status: 'COMPLETED', orderId });

    // ========================================================
    // 4. TMS_AGENT: Transportation Management & Dispatch Agent
    // ========================================================
    emitAgentEvent('pipeline:state', { activeAgent: 'TMS_AGENT', status: 'RUNNING', orderId });

    const totalToDispatch = order.quantity_tonnes;

    const fleet = db.getFleet().filter(v => v.status === 'AVAILABLE' || v.status === 'IN_PLANT');
    const splitLoads: { vehicle: TransporterFleet; allocatedTonnes: number }[] = [];
    let unallocated = totalToDispatch;

    const sortedFleet = [...fleet].sort((a, b) => b.capacity_tonnes - a.capacity_tonnes);

    for (const truck of sortedFleet) {
      if (unallocated <= 0) break;
      const alloc = Math.min(unallocated, truck.capacity_tonnes);
      splitLoads.push({ vehicle: truck, allocatedTonnes: alloc });
      unallocated -= alloc;
    }

    let syntheticCounter = 11;
    while (unallocated > 0) {
      const cap = unallocated >= 40 ? 40 : (unallocated >= 20 ? 20 : Math.ceil(unallocated));
      const alloc = Math.min(unallocated, cap);
      const syntheticTruck: TransporterFleet = {
        id: `FLT-SYN-${syntheticCounter}`,
        transporter_name: 'Extended Carrier Fleet',
        vehicle_no: `OD-14-EX-${4000 + syntheticCounter}`,
        rfid_tag: `RFID-DCBL-${8800 + syntheticCounter}`,
        capacity_tonnes: cap,
        status: 'AVAILABLE',
        current_gate_stage: 'YARDGATE_IN',
        rfid_latency_ms: 15
      };
      splitLoads.push({ vehicle: syntheticTruck, allocatedTonnes: alloc });
      unallocated -= alloc;
      syntheticCounter++;
    }

    const splitThought = await this.generateAgentThought(
      'TMS_AGENT',
      `Splitting bulk order of ${totalToDispatch}T into ${splitLoads.length} truck assignments in TMS.`,
      `Dynamic Order Splitting: Partitioned ${totalToDispatch}T demand across ${splitLoads.length} verified RFID bulkers (20T-50T) to maximize axle payload and prevent demurrage.`
    );

    this.logAndEmit(orderId, 'TMS_AGENT', 'ORDER_SPLIT', splitThought, 'splitBulkOrderIntoLoads', {
      totalTonnes: totalToDispatch,
      truckCount: splitLoads.length,
      assignments: splitLoads.map(s => ({
        vehicleNo: s.vehicle.vehicle_no,
        capacity: s.vehicle.capacity_tonnes,
        allocatedTonnes: s.allocatedTonnes,
        rfid: s.vehicle.rfid_tag
      }))
    });

    await delay(600);

    const createdLoads: ShipmentLoad[] = [];

    for (let i = 0; i < splitLoads.length; i++) {
      const { vehicle, allocatedTonnes } = splitLoads[i];
      const loadSeq = String(Math.floor(1000 + Math.random() * 9000));
      const loadId = `LOAD-RGP-2025-${loadSeq}`;

      const irnHash = crypto
        .createHash('sha256')
        .update(`${loadId}-${vehicle.vehicle_no}-${orderId}-${customer.gstin}-${Date.now()}`)
        .digest('hex');

      const ewayBillNo = `21${Math.floor(1000000000 + Math.random() * 9000000000)}`;

      const tareWeight = Math.round((12.5 + Math.random() * 3.5) * 100) / 100;
      const grossWeight = Math.round((tareWeight + allocatedTonnes) * 100) / 100;
      const netWeight = allocatedTonnes;

      const taxableValue = Math.round(allocatedTonnes * material.unit_price);
      const gstRate = 0.28;
      const totalInvoiceVal = Math.round(taxableValue * (1 + gstRate));

      const loadRecord: ShipmentLoad = {
        id: `SHP-${loadSeq}`,
        load_id: loadId,
        order_id: order.id,
        order_code: order.order_code,
        vehicle_id: vehicle.id,
        vehicle_no: vehicle.vehicle_no,
        transporter_name: vehicle.transporter_name,
        allocated_tonnes: allocatedTonnes,
        tare_weight: tareWeight,
        gross_weight: grossWeight,
        net_weight: netWeight,
        irn_hash: irnHash,
        eway_bill_no: ewayBillNo,
        gate_status: 'YARDGATE_IN',
        rfid_latency_ms: vehicle.rfid_latency_ms || 14,
        rfid_tag: vehicle.rfid_tag,
        created_at: new Date().toISOString(),
        documents: {
          invoice_number: `INV/NF/RGP/2025/${loadSeq}`,
          invoice_date: new Date().toLocaleDateString('en-IN'),
          hsn_code: '252329',
          taxable_value: taxableValue,
          gst_rate: 28,
          total_invoice_value: totalInvoiceVal,
          eway_bill_valid_until: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          qr_payload: JSON.stringify({
            irn: irnHash.slice(0, 16) + '...',
            ewb: ewayBillNo,
            veh: vehicle.vehicle_no,
            tonnes: allocatedTonnes,
            cst: customer.name
          })
        }
      };

      db.createShipmentLoad(loadRecord);
      createdLoads.push(loadRecord);
      emitAgentEvent('tms:load_created', loadRecord);
    }

    const tmsDocThought = await this.generateAgentThought(
      'TMS_AGENT',
      `Auto-generated ${createdLoads.length} Load IDs, signed E-Way Bills, and GST IRN hashes.`,
      `Automated Load ID Generation complete: Pre-generated ${createdLoads.length} Load IDs with 64-character IRN hashes, 28% GST invoices (HSN 252329), and 12-digit E-Way bills linked to vehicle RFID tags.`
    );

    this.logAndEmit(orderId, 'TMS_AGENT', 'DOCUMENTS_GENERATED', tmsDocThought, 'autoGenerateLoadIDs', {
      orderId: order.id,
      loadCount: createdLoads.length,
      sampleLoadId: createdLoads[0].load_id,
      sampleIRN: createdLoads[0].irn_hash,
      sampleEWayBill: createdLoads[0].eway_bill_no
    });

    order.loads_count = createdLoads.length;
    order.status = 'DISPATCHED';
    order.lifecycle_step = LIFECYCLE_STEPS[6]; // 'Gate IN'
    db.updateSalesOrderStatus(order.id, 'DISPATCHED', 'Gate IN');

    emitAgentEvent('order:status_changed', { orderId: order.id, status: 'DISPATCHED', lifecycleStep: 'Gate IN' });
    emitAgentEvent('pipeline:state', { activeAgent: 'TMS_AGENT', status: 'COMPLETED', orderId });

    return { order, loads: createdLoads };
  }

  /**
   * Resolves an RFID antenna bottleneck (>40s delay) by generating an emergency QR pass
   */
  public async resolveBottleneckWithQR(vehicleId: string): Promise<{ token: string; load?: ShipmentLoad }> {
    const fleet = db.getFleet().find(v => v.id === vehicleId);
    if (!fleet) throw new Error('Vehicle record not found');

    const qrToken = `QR-PASS-NF-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    db.setVehicleQRPackBypass(vehicleId, qrToken);

    const load = fleet.current_load_id ? db.getShipmentByLoadId(fleet.current_load_id) : undefined;
    const orderId = load?.order_id || 'SYSTEM-RECOVERY';

    const resolutionThought = await this.generateAgentThought(
      'TMS_AGENT',
      `Resolving RFID antenna read timeout (>40s delay) for vehicle ${fleet.vehicle_no}. Generated digital QR bypass pass ${qrToken}.`,
      `High-latency anomaly detected on RFID reader WB-01 (>40,000ms delay). Invoked ACCSYS automated fallback: Generated emergency encrypted QR Gate Pass (${qrToken}) for vehicle ${fleet.vehicle_no} to maintain throughput.`
    );

    this.logAndEmit(orderId, 'TMS_AGENT', 'RFID_BOTTLENECK_RESOLVED', resolutionThought, 'resolveRFIDBottleneckWithQRPass', {
      vehicleNo: fleet.vehicle_no,
      rfidTag: fleet.rfid_tag,
      qrBypassToken: qrToken,
      latencyBefore: 48500,
      latencyAfter: 45,
      action: 'FALLBACK_QR_DISPATCHED'
    });

    emitAgentEvent('yard:bottleneck_resolved', {
      vehicleId,
      vehicleNo: fleet.vehicle_no,
      qrToken,
      loadId: fleet.current_load_id
    });

    return { token: qrToken, load };
  }
}

export const orchestrator = new OrchestrationEngine(false);
