---
id: fm
abbr: FM
title: Funds Management
category: finance
---

# FM — Funds Management

## Overview

SAP FM (Funds Management), part of the Public Sector Management (PSM) component, is used by government agencies, public sector organizations, and universities to manage budgets at the fund/funds center/commitment item level. It enforces budget availability checks on purchasing, HR, and travel commitments. FM uses the Budget Control System (BCS) for budget entry and release, and integrates with FI, MM, HCM, and Travel Management for commitments and actuals.

## Key Topics

- Fund Master Data & Funds Centers
- Commitment Items (Cost Element Mapping)
- Budget Entry & Release (BCS)
- Budget Availability Control
- Commitment & Actual Postings
- Carryforward of Budget
- Grants Management Integration
- Year-End Closing in FM

## Business Processes

### Budget Planning & Release

| TCode    | Step Description                                     |
| -------- | ---------------------------------------------------- |
| FMSA     | Display FM account assignment (fund/funds center/CI) |
| FMBB     | Budget entry in Budget Control System (BCS)          |
| FMMPRELE | Release budget for spending                          |
| FMAVCR01 | Check budget availability and consumption            |

### Commitment & Expenditure Tracking

| TCode | Step Description                                 |
| ----- | ------------------------------------------------ |
| ME21N | Create Purchase Order — FM commitment recorded   |
| MIGO  | Goods receipt — commitment converted to actual   |
| FMRP  | FM Reporting: budget vs. commitments vs. actuals |

## Key Transactions (TCodes)

| TCode    | Description                                                 |
| -------- | ----------------------------------------------------------- |
| FMBB     | Budget Control System: enter budget                         |
| FMMPRELE | Release budget data for spending                            |
| FMDERIVE | Derivation strategy for FM account assignment (Customizing) |
| FMAVCR01 | Budget availability control reporting                       |
| FMSA     | Display FM account assignment structure                     |
| FMRP     | FM: Line Item Reports (budget/commitment/actual)            |
| FMCJ     | FM: Year-End Closing                                        |
| FR50     | Display Funds Center hierarchy                              |
| FR51     | Maintain Funds Center                                       |
| FMCIA    | Commitment Item master data                                 |

## Important Database Tables

| Table         | Description                                           |
| ------------- | ----------------------------------------------------- |
| FMFCTR        | Funds Center master data                              |
| FMCI          | Commitment Item master data                           |
| FMBDT         | FM budget document totals (by fund center/CI/version) |
| FMAVCT        | Availability control: budget consumption totals       |
| FMIT          | FM line items (commitment and actual postings)        |
| BPJA          | Annual budget values (planning and budget entries)    |
| FMFUND        | Fund master data (fund type, validity)                |
| FMDERIVE_RULE | Derivation rules for FM account assignment            |
