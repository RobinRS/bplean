---
id: trm
abbr: TRM
title: Treasury & Risk Management
category: finance
---

# TRM — Treasury & Risk Management

## Overview

SAP TRM (Treasury and Risk Management), part of SAP Financial Supply Chain Management (FSCM), manages financial instruments such as money market deals, foreign exchange transactions, bonds, derivatives, and loans. It covers the full front-office/back-office/accounting lifecycle: deal entry, position management, mark-to-market valuation, hedge accounting, and integration with FI for postings. TRM is critical for corporate treasuries managing liquidity, currency risk, and interest rate exposure.

## Key Topics

- Transaction Manager (Money Market, FX, Derivatives, Bonds)
- Position Management & Valuations (NPV, Mark-to-Market)
- Hedge Management & Effectiveness Testing
- Cash Management Integration
- Correspondence (Deal Confirmations)
- Back-Office: Settlement & Payment
- FI Posting Integration
- Risk Exposure & Reporting

## Business Processes

### FX Deal Lifecycle

| TCode      | Step Description                                |
| ---------- | ----------------------------------------------- |
| FTR_CREATE | Create FX forward deal in Transaction Manager   |
| FTR_EDIT   | Edit/modify deal terms                          |
| TPM10      | Fix and post derived flows (valuation postings) |
| F111       | Payment program — settle deal on value date     |
| TPM60      | Save NPV (net present value) calculation        |

### Hedge Accounting

| TCode      | Step Description                                      |
| ---------- | ----------------------------------------------------- |
| FTR_CREATE | Create hedging instrument (FX forward)                |
| TPMC1      | Create hedge relationship (hedging item + instrument) |
| TPM60      | Valuate NPV of hedging instrument                     |
| TPM10      | Post effectiveness results to FI                      |

## Key Transactions (TCodes)

| TCode       | Description                                            |
| ----------- | ------------------------------------------------------ |
| FTR_CREATE  | Create Treasury Transaction (FX, MM, bond, derivative) |
| FTR_EDIT    | Edit Treasury Transaction                              |
| FTR_DISPLAY | Display Treasury Transaction                           |
| TPM10       | Fix/Post/Reverse Business Transactions (derived flows) |
| TPM60       | Save NPVs for OTC transactions                         |
| TPMC1       | Create Hedge Relationship                              |
| F111        | Payment Transactions for Treasury (settlement run)     |
| FSCM_WB     | FSCM Workbench (liquidity planner overview)            |
| FF7A        | Short-Term Cash Position display                       |
| FF7B        | Liquidity Forecast display                             |

## Important Database Tables

| Table       | Description                                                   |
| ----------- | ------------------------------------------------------------- |
| VTBFHA      | Treasury transaction header (deal number, type, counterparty) |
| VTBFHAPO    | Transaction flow positions (planned and actual cashflows)     |
| VTBFHAZU    | Transaction supplement data                                   |
| VTBBEWE     | Treasury transaction movements (postings, flows)              |
| VTBPOSITION | Position data (aggregated holdings per financial object)      |
| VTBNPV      | Net Present Value results per transaction                     |
| FVVDBKONT   | Loans management account contracts                            |
| TCMS_HEDGE  | Hedge relationship definitions                                |
