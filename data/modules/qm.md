---
id: qm
abbr: QM
title: Quality Management
category: logistics
---

# QM — Quality Management

## Overview

SAP Quality Management (QM) integrates quality processes throughout the supply chain — from goods receipt inspection through production quality gates to customer complaint management.

Key areas include **Inspection Lots**, **Results Recording**, **Usage Decisions**, **Quality Notifications**, **Control Charts**, and **Certificates of Analysis**.

QM is used by quality control inspectors, lab technicians, and quality managers to ensure product compliance.

## Key Topics

- Inspection Lots
- Results Recording
- Usage Decision
- Quality Notifications
- Control Charts
- Certificates

## Business Processes

### Goods Receipt Quality Inspection

| TCode | Step Description                             |
| ----- | -------------------------------------------- |
| MIGO  | Post Goods Receipt (triggers inspection lot) |
| QA32  | Process Inspection Lot                       |
| QE01  | Record Inspection Results                    |
| QA11  | Make Usage Decision                          |

## Key Transactions (TCodes)

| TCode | Description                       |
| ----- | --------------------------------- |
| QA01  | Create Inspection Lot             |
| QA32  | Change Inspection Lot (List)      |
| QE01  | Record Results for Inspection Lot |
| QA11  | Usage Decision for Inspection Lot |
| QM01  | Create Quality Notification       |
| QP01  | Create Inspection Plan            |
| QM02  | Change Quality Notification       |

## Important Database Tables

| Table | Description                        |
| ----- | ---------------------------------- |
| QALS  | Inspection Lot Record              |
| QMEL  | Quality Notification Header        |
| QMFE  | Quality Notification: Defect Items |
| QAPP  | Inspection Lot: Assigned Sample    |
