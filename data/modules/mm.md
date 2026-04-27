---
id: mm
abbr: MM
title: Materials Management
category: logistics
---

# MM — Materials Management

## Overview

SAP Materials Management (MM) covers the entire procurement and inventory management cycle. It integrates tightly with SD, WM/EWM, FI, and PP to manage the flow of materials from vendor to warehouse to production.

Key areas include **Purchasing** (purchase requisitions, purchase orders, contracts), **Inventory Management** (goods movements, stock overview, physical inventory), **Invoice Verification** (MIRO, LIV), and **Material Master** management.

MM is used by procurement officers, warehouse managers, and invoice clerks in virtually every SAP implementation.

## Key Topics

- Purchasing
- Inventory Mgmt
- Invoice Verification
- MRP
- Vendor Master
- Material Master
- Goods Receipt
- Physical Inventory

## Business Processes

### Procure-to-Pay (P2P)

| TCode | Step Description            |
| ----- | --------------------------- |
| ME51N | Create Purchase Requisition |
| ME21N | Create Purchase Order       |
| MIGO  | Post Goods Receipt          |
| MIRO  | Enter Vendor Invoice (LIV)  |
| F110  | Automatic Payment Run       |

## Key Transactions (TCodes)

| TCode | Description                        |
| ----- | ---------------------------------- |
| MM01  | Create Material Master             |
| MM02  | Change Material Master             |
| MM03  | Display Material Master            |
| ME21N | Create Purchase Order              |
| ME23N | Display Purchase Order             |
| ME51N | Create Purchase Requisition        |
| MIGO  | Goods Movement (GR/GI/Transfer)    |
| MIRO  | Enter Incoming Invoice (LIV)       |
| MMBE  | Stock Overview                     |
| MB1A  | Goods Issue                        |
| MB51  | Material Document List             |
| ME2M  | Purchase Orders by Material        |
| MI01  | Create Physical Inventory Document |
| MK01  | Create Vendor (Purchasing)         |

## Important Database Tables

| Table | Description                        |
| ----- | ---------------------------------- |
| MARA  | General Material Data              |
| MARC  | Plant Data for Material            |
| MARD  | Storage Location Data for Material |
| EKKO  | Purchasing Document Header         |
| EKPO  | Purchasing Document Item           |
| MSEG  | Document Segment: Material         |
| MKPF  | Header: Material Document          |
| RBKP  | Document Header: Invoice Receipt   |
| LFA1  | Vendor Master (General Section)    |
| EBAN  | Purchase Requisition               |
