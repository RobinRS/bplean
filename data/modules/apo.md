---
id: apo
abbr: APO
title: Advanced Planning & Optimization / IBP
category: analytics
---

# APO — Advanced Planning & Optimization / IBP

## Overview

SAP APO (Advanced Planning and Optimization) is SAP's supply chain planning solution covering Demand Planning (DP), Supply Network Planning (SNP), Production Planning/Detailed Scheduling (PP/DS), Global Available-to-Promise (GATP), and Transportation Planning (TP/VS). It runs on a separate liveCache server with the /SAPAPO/ namespace. SAP APO is being sunset and replaced by SAP IBP (Integrated Business Planning), a cloud-based S/4HANA-aligned platform for demand, supply, inventory, and S&OP planning.

## Key Topics

- Demand Planning (DP) — Statistical Forecasting
- Supply Network Planning (SNP) — Heuristics & Optimizer
- Production Planning/Detailed Scheduling (PP/DS)
- Global ATP (Available-to-Promise)
- Transport Planning (TP/VS)
- Planning Books & Data Views
- CIF Integration (Core Interface to ERP)
- SAP IBP: Demand, Supply, Inventory, S&OP

## Business Processes

### Demand Planning Cycle (APO-DP)

| TCode              | Step Description                                     |
| ------------------ | ---------------------------------------------------- |
| /SAPAPO/MC90       | Release demand plan to SNP/production                |
| /SAPAPO/MSDP_ADMIN | Administer planning area / planning object structure |
| /SAPAPO/SDP94      | Interactive Demand Planning (statistical forecast)   |
| /SAPAPO/MC90       | Release forecast to supply planning                  |

### Supply Network Planning (APO-SNP)

| TCode          | Step Description                       |
| -------------- | -------------------------------------- |
| /SAPAPO/SNP94  | Interactive SNP planning board         |
| /SAPAPO/SNPOPT | Run SNP optimizer or heuristic         |
| /SAPAPO/PP_CIF | Transfer planned orders to ERP via CIF |

## Key Transactions (TCodes)

| TCode              | Description                                      |
| ------------------ | ------------------------------------------------ |
| /SAPAPO/SDP94      | Interactive Demand Planning (DP planning book)   |
| /SAPAPO/SNP94      | Interactive SNP Supply Network Planning board    |
| /SAPAPO/SNPOPT     | SNP Optimizer run                                |
| /SAPAPO/MC90       | Release demand plan / macros for DP              |
| /SAPAPO/MSDP_ADMIN | Planning area administration                     |
| /SAPAPO/SDP8B      | Maintain Planning Book and Data View             |
| /SAPAPO/RRP3       | Product View — single product SNP/PP-DS planning |
| /SAPAPO/CDPSB0     | PP/DS Planning Board                             |
| CFM1               | CIF: Activate CIF integration model (ERP side)   |
| CF21               | Initial transfer of master data to APO via CIF   |

## Important Database Tables

| Table            | Description                                         |
| ---------------- | --------------------------------------------------- |
| /SAPAPO/MAT      | APO Product (Material) master data                  |
| /SAPAPO/MATLOC   | Location-product master (product at plant/DC level) |
| /SAPAPO/LOC      | APO Location master (plant, distribution center)    |
| /SAPAPO/RES_HEAD | APO Resource header data (capacity resources)       |
| /SAPAPO/TR       | Transportation Lane definitions in APO              |
| /SAPAPO/TRPROD   | Source of Supply (procurement relationship)         |
| /SAPAPO/ORDKEY   | APO Order key mapping (order numbers)               |
| CIFMASSILOG      | CIF integration model application log (ERP)         |
