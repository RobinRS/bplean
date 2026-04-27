---
id: tm
abbr: TM
title: Transportation Management
category: logistics
---

# TM — Transportation Management

## Overview

SAP TM (Transportation Management) is a standalone or S/4HANA-embedded module for end-to-end freight management, covering freight order creation, carrier selection, route optimization, freight costing, and settlement. It handles both road, rail, ocean, and air transport and integrates with SD/MM for order and delivery-based transport planning. In S/4HANA it is embedded (sTM) using /SCMTMS/ namespace transaction codes.

## Key Topics

- Freight Order Management
- Transportation Planning & Optimization
- Carrier Selection & Tendering
- Freight Charge Calculation
- Dangerous Goods Handling
- Track & Trace
- Transportation Network (Lanes, Locations)
- Settlement & Freight Invoice Verification

## Business Processes

### Plan-to-Ship (Outbound Transport)

| TCode          | Step Description                                 |
| -------------- | ------------------------------------------------ |
| /SCMTMS/FU_OVW | Freight unit overview — view units to be planned |
| /SCMTMS/PLN    | Transportation cockpit: plan freight orders      |
| /SCMTMS/ORD    | Create/manage freight order for carrier          |
| /SCMTMS/TOR    | Manage transportation order execution            |
| /SCMTMS/PR1    | Calculate and settle freight charges             |

### Carrier Tendering

| TCode        | Step Description                            |
| ------------ | ------------------------------------------- |
| /SCMTMS/ORD  | Create freight order                        |
| /SCMTMS/TEND | Initiate carrier tendering process          |
| /SCMTMS/ORD  | Accept carrier response and confirm booking |

## Key Transactions (TCodes)

| TCode          | Description                                              |
| -------------- | -------------------------------------------------------- |
| /SCMTMS/TOR    | Create/manage Transportation Orders                      |
| /SCMTMS/ORD    | Freight Order management                                 |
| /SCMTMS/PLN    | Transportation Planning cockpit (optimizer)              |
| /SCMTMS/FU_OVW | Freight Unit overview and monitoring                     |
| /SCMTMS/PR1    | Freight charge calculation                               |
| /SCMTMS/LOC3   | Maintain Locations (warehouses, ports, hubs)             |
| /SCMTMS/TL5    | Maintain Transportation Lanes                            |
| /SCMTMS/TEND   | Carrier tendering                                        |
| /SCMTMS/TRACK  | Track and Trace for freight orders                       |
| /SCMTMS/MON_FO | Freight Order monitoring                                 |
| VT01N          | Create Shipment (classic LE-TRA, used in non-TM systems) |
| VI01           | Create Shipment Cost Document (classic)                  |

## Important Database Tables

| Table            | Description                                |
| ---------------- | ------------------------------------------ |
| /SCMTMS/D_TOR    | Transportation Order root/header data      |
| /SCMTMS/D_TORROT | Forwarding Order root data                 |
| /SCMTMS/D_TORITM | Transportation Order item data             |
| /SCMTMS/D_FU     | Freight Unit header data                   |
| /SCMTMS/D_LOC    | Location master data (hubs, plants, ports) |
| /SCMTMS/D_TL     | Transportation Lane definitions            |
| /SCMTMS/D_CHG    | Freight charge calculation results         |
| /SCMTMS/D_STAGE  | Transportation stage data                  |
