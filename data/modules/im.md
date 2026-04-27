---
id: im
abbr: IM
title: Investment Management
category: finance
---

# IM — Investment Management

## Overview

SAP IM (Investment Management) supports planning, budgeting, and controlling of capital investment programs (CAPEX). It uses investment programs (hierarchies of budget positions) and appropriation requests as precursors to internal orders or WBS elements (project systems). IM integrates with CO (internal orders), PS (projects), AA (asset accounting), and FI. It is particularly used for planning multi-year capital budgets and ensuring CAPEX stays within approved limits.

## Key Topics

- Investment Programs & Hierarchies
- Appropriation Requests (CAPEX requests)
- Budget Planning & Approval
- Assignment to Internal Orders / WBS Elements
- Asset Under Construction (AuC) Integration
- Settlement to Fixed Assets
- CO/PS Integration
- IM Reporting & Budget Monitoring

## Business Processes

### CAPEX Approval & Budgeting

| TCode | Step Description                                      |
| ----- | ----------------------------------------------------- |
| IMA11 | Create Appropriation Request (initial CAPEX proposal) |
| IM01  | Create Investment Program (annual budget structure)   |
| IM22  | Enter planned values on investment program positions  |
| IM30  | Approve and release budget to positions               |
| IM52  | Top-down distribution of approved budget              |

### Order-to-Asset Capitalization

| TCode | Step Description                                  |
| ----- | ------------------------------------------------- |
| KO01  | Create Internal Order assigned to IM position     |
| ME21N | Purchase Order against investment order           |
| MIGO  | Goods receipt — costs posted to internal order    |
| KO88  | Settle internal order to Asset Under Construction |

## Key Transactions (TCodes)

| TCode          | Description                                         |
| -------------- | --------------------------------------------------- |
| IM01           | Create Investment Program                           |
| IM02           | Change Investment Program                           |
| IM22           | Enter Plan Values on Investment Program             |
| IM30           | Budget Investment Program — release budgets         |
| IM52           | Top-Down Budgeting (distribute budget to positions) |
| IMA11          | Create Appropriation Request                        |
| IMA12          | Change Appropriation Request                        |
| IMCCP2         | Investment Program: Plan/Budget/Actual overview     |
| S_ALR_87012936 | IM: Budget/Actual/Commitment report for positions   |
| KO88           | Settle internal order (CO integration)              |

## Important Database Tables

| Table  | Description                                                   |
| ------ | ------------------------------------------------------------- |
| IMAK   | Appropriation request general data (header)                   |
| IMPR   | Investment program positions (hierarchy nodes)                |
| IMZO   | Assignment of orders/WBS elements to IM positions             |
| BPJA   | Annual budget/plan values (shared with FM and CO)             |
| IMAKP  | Appropriation request: cost type distribution                 |
| IMAKPA | Appropriation request: cost center/business area distribution |
| KOSTL  | Cost center master (used in IM account assignments)           |
| PRPS   | WBS Element master data (PS integration)                      |
