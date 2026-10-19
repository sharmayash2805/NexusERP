import React, { useState } from 'react';
import { ShipmentLoad, SalesOrder, Customer, Material } from '../types/index.ts';
import { X, FileText, QrCode, Shield, Printer } from 'lucide-react';

interface ComplianceModalProps {
  load: ShipmentLoad | null;
  order?: SalesOrder;
  customer?: Customer;
  material?: Material;
  onClose: () => void;
}

export const ComplianceModal: React.FC<ComplianceModalProps> = ({
  load,
  order,
  customer,
  material,
  onClose
}) => {
  const [activeDocTab, setActiveDocTab] = useState<'invoice' | 'eway' | 'gatepass'>('invoice');

  if (!load) return null;

  const unitPrice = material?.unit_price || 5200;
  const taxableValue = load.allocated_tonnes * unitPrice;
  const cgst = Math.round(taxableValue * 0.14);
  const sgst = Math.round(taxableValue * 0.14);
  const grandTotal = taxableValue + cgst + sgst;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-lg w-full max-w-3xl shadow-2xl overflow-hidden my-8 text-slate-100">
        
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/40 text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 font-mono">
                Statutory Dispatch &amp; GST Compliance Suite (2025) — {load.load_id}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Vehicle: {load.vehicle_no} · Carrier: {load.transporter_name}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-mono flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Type Switcher */}
        <div className="px-6 py-2.5 bg-slate-950/60 border-b border-slate-800 flex space-x-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => setActiveDocTab('invoice')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              activeDocTab === 'invoice'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            1. GST Tax Invoice &amp; IRN (28% Slab)
          </button>
          <button
            type="button"
            onClick={() => setActiveDocTab('eway')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              activeDocTab === 'eway'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            2. NIC 12-Digit E-Way Bill
          </button>
          <button
            type="button"
            onClick={() => setActiveDocTab('gatepass')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              activeDocTab === 'gatepass'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            3. ACCSYS Weighbridge Gate Pass
          </button>
        </div>

        {/* Document Body */}
        <div className="p-6 font-mono text-xs space-y-4">
          {activeDocTab === 'invoice' && (
            <div className="bg-slate-950 border border-slate-800 rounded p-5 space-y-4">
              <div className="flex flex-wrap justify-between gap-4 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-amber-400 font-bold uppercase block">Supplier Plant (Consignor)</span>
                  <strong className="text-slate-100 text-sm">Rajgangpur Cement Works (Unit 01)</strong>
                  <p className="text-slate-400 text-[11px]">Sundergarh District, Odisha - 770017 · GSTIN: 21AABCD1000R1ZP</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Invoice Date: <strong className="text-slate-100">2025</strong></span>
                  <span className="text-slate-400 block">Sales Area: <strong className="text-amber-400">{order?.sales_area_composite || '1100-10-01'}</strong></span>
                </div>
              </div>

              <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase block">64-Character Cryptographic GST IRN (SHA-256)</span>
                <code className="text-emerald-400 text-[11px] break-all font-bold">{load.irn_hash}</code>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Tier 1 (Sold-To Party)</span>
                  <strong className="text-slate-100 block mt-0.5">{customer?.tier1_sold_to || order?.customer_name}</strong>
                </div>
                <div className="p-3 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Tier 2 (Ship-To Consignee)</span>
                  <strong className="text-slate-100 block mt-0.5">{customer?.tier2_ship_to || 'Regional Site'}</strong>
                </div>
                <div className="p-3 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Tier 3 (Unloading Point)</span>
                  <strong className="text-amber-400 block mt-0.5">{customer?.tier3_unloading_point || 'Silo Bay'}</strong>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Material: {material?.name || order?.material_name} (HSN 252329) · {load.allocated_tonnes} MT @ Rs {unitPrice}/MT</span>
                  <strong className="text-slate-100">Rs {taxableValue.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Central GST (CGST @ 14%)</span>
                  <span>Rs {cgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>State GST (SGST @ 14%)</span>
                  <span>Rs {sgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-amber-400 border-t border-slate-800 pt-2">
                  <span>Total Invoice Value (INR)</span>
                  <span>Rs {grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {activeDocTab === 'eway' && (
            <div className="bg-slate-950 border border-slate-800 rounded p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-amber-400 font-bold uppercase block">National Informatics Centre (NIC) E-Way Bill (2025)</span>
                  <strong className="text-lg text-slate-100">EWB No: {load.eway_bill_no}</strong>
                </div>
                <Shield className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]"> Prime Vehicle Number</span>
                  <strong className="text-slate-100 text-sm">{load.vehicle_no}</strong>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Carrier / Transporter</span>
                  <strong className="text-slate-100 text-sm">{load.transporter_name}</strong>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Dispatch Origin</span>
                  <strong className="text-slate-100">Rajgangpur Plant (Odisha - 770017)</strong>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Destination Unloading Point</span>
                  <strong className="text-amber-400">{customer?.tier3_unloading_point || 'Customer Site'}</strong>
                </div>
              </div>
            </div>
          )}

          {activeDocTab === 'gatepass' && (
            <div className="bg-slate-950 border border-slate-800 rounded p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-amber-400 font-bold uppercase block">ACCSYS Weighbridge &amp; Security Gate Pass (2025)</span>
                  <strong className="text-slate-100 text-sm">Gate Pass ID: GP-{load.load_id}</strong>
                </div>
                <QrCode className="w-8 h-8 text-amber-400" />
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">WB-01 Tare Weight</span>
                  <strong className="text-slate-100 text-base">{load.tare_weight} MT</strong>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">WB-02 Gross Weight</span>
                  <strong className="text-slate-100 text-base">{load.gross_weight} MT</strong>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-emerald-500/40">
                  <span className="text-emerald-400 block text-[10px]">Net Cement Payload</span>
                  <strong className="text-emerald-400 text-base">{load.net_weight} MT</strong>
                </div>
              </div>
              <div className="p-3 bg-slate-900 rounded border border-slate-800 flex items-center justify-between">
                <span>UHF RFID Tag: <strong className="text-slate-100">{load.rfid_tag}</strong></span>
                <span className="text-emerald-400 font-bold">Stage: {load.gate_status}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
