# NexusFlow SCM: Architecture Drawer, Role Workspaces & Sample Data Induction

A comprehensive upgrade to NexusFlow SCM implementing a top expandable Architecture & User Guide drawer, dynamic role-tailored workspaces, an interactive authentication modal with explicit sample credentials (including Admin), complete sample data induction with transparent generation mechanics, evaluated DCBL internship upgradations, and strict 2025 timestamping.

***

## User Review & Critical Decisions

> [!IMPORTANT]
> The following user preferences were confirmed and will govern the implementation:
>
> 1. **Top Expandable Guide**: A persistent top header button ("Architecture & User Guide") that toggles an expandable slide-down drawer with quick-tab navigation across all operational screens without navigating away.
> 2. **Role Workspace Adaptation**: Changing roles (`PLANT_ADMIN`, `DO_OFFICER`, `TRANSPORTER`) will strictly transform the active workspace:
>    - **Plant Admin**: Full orchestrator dashboard, system parameter controls, multi-agent pipeline, raw material procurement, database management, and complete audit trail.
>    - **DO Officer**: Specialized Delivery Order console, customer credit clearance, sales area code validator, load fracturing preview, and dispatch authorization.
>    - **Transporter**: Dedicated fleet carrier view, vehicle assignment, RFID antenna timeout status, weighbridge scale readings, emergency QR pass generator, and transit damage claims ledger.
> 3. **Authentication Modal with Credentials**: Interactive login dialog featuring sample accounts and one-click credential autofill:
>    - **Plant Admin**: `admin@nexusflow.scm` / `Admin@2025`
>    - **DO Officer**: `do.officer@nexusflow.scm` / `Officer@2025`
>    - **Transporter**: `fleet.transporter@nexusflow.scm` / `Fleet@2025`
> 4. **Sample Data Induction Details**: A transparent "Sample Data Induction Inspector" explaining the origin, stoichiometry, and relationship graphs of all seeded customer tiers, silo stocks, fleet RFID tags, purchase orders, and mill jobs.
> 5. **DCBL Internship Upgradations Evaluated**: Dedicated section documenting advanced plant improvements modeled after Rajgangpur operations (Rail Rake automation, Alternative Fuels monitoring, Ultrasonic radar bin gauging, and Biometric e-POD).
> 6. **Strict 2025 Timestamping**: All dates, load serials (`LOAD-RGP-2025-XXXX`), invoices, logs, and system references locked strictly to year 2025.

***

## 1. Overview & Core Concept

### What It Delivers
- **Top Expandable Architecture & User Guide Drawer**: Clean slide-down drawer accessible from any tab via a dedicated top button, containing 6 interactive reference sections:
  1. *Internship Research Background & Dalmia Cement Rajgangpur Context*
  2. *Autonomous Multi-Agent Topology (SD, PP, MM, TMS)*
  3. *Stoichiometric BOM Formulas & Interactive Calculator*
  4. *15-Step Order Execution Lifecycle*
  5. *ACCSYS Weighbridge & RFID Bottleneck Protocol*
  6. *Evaluated DCBL Internship Upgradations & Future Scalability*
- **Role-Tailored Workspaces**: Solves the previous static role behavior by dynamically switching views, tools, and permissions:
  - *Plant Logistics Head*: Master control tower with multi-agent execution, cross-module ledger, and database console.
  - *DO Officer*: Order vetting, credit balance verification, and dynamic bulk load assignment.
  - *Transporter*: Real-time yard vehicle status, gate weighbridge progression, RFID choke alerts, and POD submission.
- **Interactive Authentication Modal**: Accessible from the top header with one-click autofill for Admin, DO Officer, and Transporter credentials, maintaining active session state.
- **Transparent Sample Data Induction**: Clear in-app documentation and UI badges detailing how raw materials, customers, carrier fleets, and SAP ledger records are generated and seeded.

***

## 2. User Experience & Visual Design

### Light Industrial Workstation Aesthetic
- **Canvas & Surfaces**: Clean crisp slate canvas (`bg-slate-100`), pure white `#ffffff` cards framed by hairline steel borders (`border-slate-300`), high-contrast dark typography (`text-slate-900`), and precision amber `#d97706` accents.
- **Expandable Drawer Interaction**: Smooth CSS slide-down animation below the top bar, with quick tab switcher, search/filter, and instant close button.
- **Role Adaptation Banner**: Clear contextual banner at the top of the workspace indicating the active role, operational jurisdiction, and available actions.
- **Single-Line Controls**: All buttons, role indicators, and nav tabs adhere to single-line text formatting (`whitespace-nowrap shrink-0`) with zero awkward wrapping.

***

## 3. Key Product Decisions & Trade-Offs

- **Slide-Down Drawer vs. Separate Tab**:
  - *Chosen Approach*: Implement the Architecture & User Guide as both an instant expandable slide-down drawer accessible anywhere AND retain the full tab for deep reading.
  - *Why*: Allows operators to reference BOM ratios or the 15-step lifecycle without losing their place in the dispatch wizard or yard weighbridge.
- **Role-Based Workspace Mutation**:
  - *Chosen Approach*: Conditional layout rendering based on `currentRole`, showing custom action cards and customized views rather than just a cosmetic dropdown label.
  - *Why*: Directly addresses the user's feedback that changing roles was not having any visible effect.
- **Strict 2025 Datetime Anchoring**:
  - *Chosen Approach*: Explicit date formatters and seed generators locked to the 2025 calendar year (`2025-01-15` through `2025-12-31`).

***

## 4. Technical Architecture & System Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    NexusFlow SCM Industrial Workstation (2025)                  │
│                                                                                 │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │ Top Navigation Bar: Wordmark · Role Badge · Auth Modal · Guide Button     │  │
│  └─────────────────────────────────────┬─────────────────────────────────────┘  │
│                                        │                                        │
│  ┌─────────────────────────────────────▼─────────────────────────────────────┐  │
│  │ [EXPANDABLE DRAWER] Top Architecture & User Guide (Slide-Down)            │  │
│  │ - Rajgangpur Research Context     - Multi-Agent Orchestration Map        │  │
│  │ - Stoichiometric BOM Calculator   - 15-Step Order Stepper                │  │
│  │ - Sample Data Induction Details   - Evaluated DCBL Upgradations (2025)   │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │ Dynamic Role-Tailored Workspace                                           │  │
│  │   ┌─────────────────────┐ ┌────────────────────┐ ┌──────────────────────┐ │  │
│  │   │ PLANT_ADMIN View    │ │ DO_OFFICER View    │ │ TRANSPORTER View     │ │  │
│  │   │ - Master Orchestrator│ │ - Order Approval   │ │ - Fleet Live Yard    │ │  │
│  │   │ - Cross-Module Ledger│ │ - Credit Clearance │ │ - RFID Choke & Bypass│ │  │
│  │   │ - Database Console  │ │ - 3-Tier Resolution│ │ - POD & FICO Claims  │ │  │
│  │   └─────────────────────┘ └────────────────────┘ └──────────────────────┘ │  │
│  └─────────────────────────────────────┬─────────────────────────────────────┘  │
│                                        │                                        │
│                                        ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │ Node.js + Express Backend & Real-time Socket.io Streaming (Port 3000)     │  │
│  │ - Deterministic Seed Data (2025)   - Multi-Agent Engine (SD, PP, MM, TMS) │  │
│  │ - Role Session & Credential Store  - Sample Data Induction Metadata      │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

***

## 5. Implementation Steps

1. **Authentication Modal & Credential Store (`src/components/AuthModal.tsx`)**:
   - Create interactive login dialog with sample accounts and 1-click autofill for:
     - `admin@nexusflow.scm` / `Admin@2025` (Plant Logistics Head)
     - `do.officer@nexusflow.scm` / `Officer@2025` (Delivery Order Officer)
     - `fleet.transporter@nexusflow.scm` / `Fleet@2025` (Fleet Transporter)
   - Store session state and synchronize with backend `/api/auth/login` and `/api/auth/switch-role`.
2. **Top Expandable Architecture & User Guide Drawer (`src/components/TopGuideDrawer.tsx`)**:
   - Build slide-down drawer triggered by a prominent button in `Header.tsx`.
   - Incorporate the comprehensive user manual, interactive BOM calculator, 15-step lifecycle, ACCSYS RFID guide, transparent sample data induction details, and DCBL internship upgradations.
3. **Role-Tailored Workspaces (`src/components/RoleWorkspace.tsx` / `src/App.tsx`)**:
   - Refactor UI so changing roles immediately alters layout, active tabs, and actionable controls:
     - *Plant Admin*: Access to all 5 modules, full dispatch wizard, MM POs, PP mill runs, and database SQL console.
     - *DO Officer*: Streamlined order acceptance, credit checks, sales area mapping, and load fracturing dispatch slips.
     - *Transporter*: Dedicated carrier dashboard with RFID status, weighbridge tare/gross tracking, QR bypass pass generation, and damage recovery ledger.
4. **Sample Data Induction Details & 2025 Timestamping (`src/server/db.ts` & `src/types/index.ts`)**:
   - Lock all timestamps and serial identifiers to 2025 (`LOAD-RGP-2025-XXXX`, `INV/NF/RGP/2025/XXXX`).
   - Add explicit documentation on how sample data is induced (initialization logic, material stocks, customer credit calculations, and vendor lead times).
5. **Evaluated DCBL Internship Upgradations**:
   - Add deep-dive technical evaluations of proposed industrial enhancements (Rail Rake logistics, Alternative Fuel telemetry, Ultrasonic Silo Radars, Biometric e-POD).
6. **Verification & Testing**:
   - Validate with `compile_applet` and `lint_applet`.
   - Verify role switching, login autofill, drawer slide animation, and 2025 dates across all views.
