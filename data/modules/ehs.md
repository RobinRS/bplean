---
id: ehs
abbr: EHS
title: Environment, Health & Safety
category: technical
---

# EHS — Environment, Health & Safety

## Overview

SAP EHS (Environment, Health and Safety) manages chemical/product safety data, dangerous goods compliance, waste management, industrial hygiene, occupational health, and incident reporting. In S/4HANA it is branded as SAP EHS Management (EHSM) with Fiori-based apps. EHS integrates with MM (material management of hazardous substances), SD (dangerous goods in deliveries), and HCM (occupational health records). It is critical for chemical, manufacturing, and process industries.

## Key Topics

- Substance/Product Safety Data Sheets (SDS)
- Dangerous Goods Management (ADR/IATA/IMDG compliance)
- Hazardous Substance Management
- Waste Management & Disposal
- Industrial Hygiene (exposure limits, workplace assessments)
- Occupational Health (medical surveillance)
- Incident & Near-Miss Management
- Environmental Compliance Reporting

## Business Processes

### Dangerous Goods Check in Outbound Delivery

| TCode | Step Description                                  |
| ----- | ------------------------------------------------- |
| DGMG  | Maintain dangerous goods master data for material |
| VL01N | Create delivery — system triggers DG check        |
| VL02N | Process delivery with dangerous goods documents   |
| VT01N | Create shipment with DG classification            |

### Incident Management

| TCode  | Step Description                         |
| ------ | ---------------------------------------- |
| EHSM   | Access EHS Management Fiori launchpad    |
| CBIH91 | Create Incident/Accident report (IH&S)   |
| CBIH92 | Evaluate and process incident measures   |
| CBIH90 | Display incident overview and statistics |

## Key Transactions (TCodes)

| TCode  | Description                                     |
| ------ | ----------------------------------------------- |
| CBIH00 | Industrial Hygiene and Safety initial menu      |
| CBIH91 | Create accident/incident notification           |
| CBIH92 | Change accident/incident notification           |
| CBIH71 | Workplace risk assessment                       |
| DGMG   | Dangerous Goods Management for materials        |
| CG00   | Basic Data & Tools for substance management     |
| CG02   | Maintain substance/product safety specification |
| CG42   | Output Safety Data Sheets                       |
| POHA   | Occupational Health: initial menu               |
| EHSM   | EHS Management main menu (S/4HANA Fiori-based)  |

## Important Database Tables

| Table  | Description                                                          |
| ------ | -------------------------------------------------------------------- |
| CRHD   | Work center/resource header (used for workplace definitions in IH&S) |
| IFLOT  | Functional Location master (integration with EHS workplaces)         |
| QMEL   | Notification/incident header (shared with CS/PM)                     |
| ESTL   | EHS specification item data (substance specifications)               |
| ESTO   | EHS specification header                                             |
| ESTH   | EHS specification header text                                        |
| T7EH10 | EHS: Incident type configuration table                               |
| DGBE   | Dangerous goods master classification data                           |
