---
id: wm
abbr: WM
title: Warehouse Management
category: logistics
---

# WM — Warehouse Management

## Overview

Classic SAP WM (pre-EWM) manages physical warehouse operations at the storage bin level, including putaway, picking, transfer orders, and inventory within one or more warehouse numbers. It integrates tightly with MM for goods movements and is the predecessor to Extended Warehouse Management (EWM). In S/4HANA, classic WM has been replaced by EWM, but many brownfield systems still run WM.

## Key Topics

- Transfer Orders & Transfer Requirements
- Storage Bins & Storage Types
- Putaway Strategies
- Picking Strategies
- Physical Inventory (WM-Level)
- Quants & Stock Management
- Warehouse Structure Configuration
- WM-MM Integration

## Business Processes

### Inbound Goods (Goods-In Process)

| TCode | Step Description                                          |
| ----- | --------------------------------------------------------- |
| MIGO  | Post Goods Receipt from PO (creates transfer requirement) |
| LB01  | Create Transfer Requirement manually (if needed)          |
| LT0A  | Create Transfer Order from Goods Receipt                  |
| LT12  | Confirm Transfer Order (putaway completion)               |

### Outbound Goods (Picking Process)

| TCode | Step Description                            |
| ----- | ------------------------------------------- |
| VL02N | Create/process outbound delivery in SD      |
| LT0B  | Create Transfer Order for outbound delivery |
| LT12  | Confirm Transfer Order (picking completion) |
| VL02N | Post goods issue on delivery                |

### Physical Inventory (Cycle Counting)

| TCode | Step Description                       |
| ----- | -------------------------------------- |
| LI01  | Create WM physical inventory document  |
| LI11N | Enter inventory count                  |
| LI14  | Post inventory differences             |
| MI07  | Post differences in MM (if applicable) |

## Key Transactions (TCodes)

| TCode | Description                                 |
| ----- | ------------------------------------------- |
| LT01  | Create Transfer Order (manual)              |
| LT0A  | Create Transfer Order from Goods Receipt    |
| LT0B  | Create Transfer Order for Outbound Delivery |
| LT12  | Confirm Transfer Order                      |
| LT1A  | Confirm Transfer Order (item level)         |
| LB01  | Create Transfer Requirement                 |
| LB11  | Transfer Requirements for Material          |
| LS01N | Create Storage Bin                          |
| LS24  | Display Stocks per Bin                      |
| LS26  | WM Stock per Storage Type                   |
| LX02  | List of Empty Storage Bins                  |
| LI01  | Create Physical Inventory Document (WM)     |
| LI11N | Enter Inventory Count (WM)                  |
| LL01  | Warehouse Activity Monitor                  |
| LQ01  | Transfer Posting (Quant)                    |

## Important Database Tables

| Table | Description                                              |
| ----- | -------------------------------------------------------- |
| LGPLA | Storage bin master data (bin addresses within warehouse) |
| LQUA  | Quants — stock quantity per storage bin/material/batch   |
| LTAP  | Transfer order items (source/destination bin, quantity)  |
| LTBK  | Transfer order header (warehouse, type, date)            |
| LEIN  | Storage unit header records                              |
| LINK  | WM physical inventory document header                    |
| LINP  | WM physical inventory document item                      |
| T300  | Warehouse number master configuration table              |
