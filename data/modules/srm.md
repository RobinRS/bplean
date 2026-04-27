---
id: srm
abbr: SRM
title: Supplier Relationship Management
category: logistics
---

# SRM — Supplier Relationship Management

## Overview

SAP SRM (Supplier Relationship Management) was SAP's e-procurement and supplier collaboration platform, enabling self-service procurement (shopping carts), strategic sourcing, contract management, and supplier evaluation. SRM 7.x is the last major standalone version and is being succeeded by SAP Ariba for indirect procurement and SAP S/4HANA Central Procurement. SRM introduced the concept of the employee self-service shopping cart that generates POs automatically in the backend ERP.

## Key Topics

- Shopping Cart (Self-Service Procurement)
- Purchase Order Creation & Approval
- Contract Management (Local & Central Contracts)
- Supplier Qualification & Evaluation
- RFx (Request for Quotation) & Bidding
- Catalog Management (Internal Catalogs, OCI)
- Workflow & Approval Processes
- SRM-ERP Backend Integration

## Business Processes

### Self-Service Procurement (Shopping Cart to PO)

| TCode      | Step Description                              |
| ---------- | --------------------------------------------- |
| BBPSC01    | Create Shopping Cart (full functionality)     |
| BBPSC02    | Create Shopping Cart (wizard mode)            |
| BBP_POC    | Approve shopping cart (approver's worklist)   |
| BBP_POC    | Shopping cart generates PO in SRM/ERP backend |
| BBP_MON_SC | Monitor shopping cart status                  |

### RFx / Bidding Process

| TCode     | Step Description                               |
| --------- | ---------------------------------------------- |
| BBPRFX    | Create RFQ/Request for Proposal in SRM         |
| BBPBIDDER | Supplier submits bid via Bidding Engine        |
| BBPBIDCMP | Compare and evaluate bids                      |
| ME31K     | Create contract from awarded bid (ERP backend) |

## Key Transactions (TCodes)

| TCode      | Description                                       |
| ---------- | ------------------------------------------------- |
| BBPSC01    | Create Shopping Cart — full functionality         |
| BBPSC02    | Create Shopping Cart — wizard mode                |
| BBPSC03    | Create Shopping Cart — enjoy mode                 |
| BBP_MON_SC | Monitor Shopping Carts (status overview)          |
| BBP_MON_PO | Monitor Purchase Orders in SRM                    |
| BBP_PD     | Display SRM purchasing documents (generic viewer) |
| BBPRFX     | Create/manage Request for Quotation (RFx)         |
| BBPBIDCMP  | Bid comparison and evaluation                     |
| PPOSV_BBP  | Display Supplier Groups (replicated vendors)      |
| BBPUPDVD   | Update vendor master from ECC to SRM              |

## Important Database Tables

| Table            | Description                                   |
| ---------------- | --------------------------------------------- |
| BBP_PDHGP        | SRM purchasing document header (general part) |
| BBP_PDORG        | SRM purchasing document: organizational data  |
| BBP_PDITM        | SRM purchasing document item data             |
| BBP_PDACC        | SRM purchasing document: account assignment   |
| BBP_D_SC_ITEM    | Shopping cart item data                       |
| BBP_CTRMAIN      | SRM contract header data                      |
| BBP_D_VENDOR     | Vendor/supplier data replicated to SRM        |
| BBP_DOCUMENT_TAB | SRM document status and workflow link table   |
