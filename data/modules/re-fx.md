---
id: re-fx
abbr: RE_FX
title: Real Estate Flexible (RE-FX)
category: finance
---

# RE_FX — Real Estate Flexible (RE-FX)

## Overview

SAP RE-FX (Flexible Real Estate Management) manages the full lifecycle of real estate portfolios including property master data (business entities, buildings, rental objects), lease contracts, periodic posting of rents and service charges, rent adjustment, and integration with FI for accounting. It replaced the older classical RE module and uses a flexible object model. RE-FX is relevant for companies managing large property portfolios whether as landlord, tenant, or both.

## Key Topics

- Real Estate Master Data (Business Entity, Building, Land, Rental Unit)
- Lease-In and Lease-Out Contracts
- Periodic Posting (Rent & Charges)
- Service Charge Settlement
- Rent Adjustment (Index-Based, Comparative Value)
- Sales-Based Rent
- Input Tax Treatment
- RE-FX to FI Integration

## Business Processes

### Lease Contract Management

| TCode  | Step Description                                   |
| ------ | -------------------------------------------------- |
| RE80   | RE Navigator — create/manage real estate objects   |
| REBDBU | Create/maintain Building master data               |
| RECN   | Create Lease-Out Contract for rental unit          |
| RERAPP | Approve contract and activate periodic posting     |
| RERAPP | Periodic posting run (post rent receivables to FI) |

### Service Charge Settlement

| TCode  | Step Description                                    |
| ------ | --------------------------------------------------- |
| REKHNE | Create settlement (operating cost statement)        |
| REKHNE | Calculate and distribute service charges to tenants |
| VF01   | Billing run for final settlement charges            |

## Key Transactions (TCodes)

| TCode   | Description                                   |
| ------- | --------------------------------------------- |
| RE80    | RE Navigator — central RE-FX workbench        |
| RECN    | Process Real Estate Contracts (create/change) |
| REEX    | Display Real Estate Objects (explorer)        |
| REBDBU  | Process Building (create/change)              |
| REBDRO  | Process Rental Object (unit)                  |
| REBDBE  | Process Business Entity                       |
| RERAPP  | Periodic Posting — post periodic rents to FI  |
| REKHNE  | Settlement of Operating Costs                 |
| RERAADJ | Rent Adjustment processing                    |
| REISBP  | Business Partner for Real Estate              |
| SPRO    | RE-FX Customizing (IMG)                       |

## Important Database Tables

| Table    | Description                                                                |
| -------- | -------------------------------------------------------------------------- |
| VIBDBU   | Building master data (new RE-FX table, replaces VIOB03)                    |
| VIBDRO   | Rental object/unit master data (replaces VIMI01)                           |
| VICNCN   | Real estate contract header data (replaces VICN01)                         |
| VICN01   | Contract data (classic, still referenced in many systems)                  |
| VIOB00   | Real estate object assignment (object-to-account assignment)               |
| VIMI01   | Rental unit master data (classic view, still used)                         |
| REKHKOPF | Service charge settlement header                                           |
| TSTCT    | Text table for transaction codes (general SAP, referenced in RE-FX config) |
