---
id: mdg
abbr: MDG
title: Master Data Governance
category: technical
---

# MDG — Master Data Governance

## Overview

SAP MDG (Master Data Governance) provides a central framework for governed master data consolidation and maintenance across SAP systems. It uses change request workflows (via BRF+ and MSMP) to ensure data quality, approval processes, and mass data processing before replicating approved records to production master data tables. MDG supports domain-specific applications for Material (MDG-M), Finance (MDG-F), Business Partner/Customer/Supplier (MDG-BP), and Custom Objects. In S/4HANA, MDG is deeply integrated as the default master data governance layer.

## Key Topics

- Change Request Management & Workflows
- MDG Data Models (Flex vs. Reuse)
- Material Master Governance (MDG-M)
- Business Partner Governance (MDG-BP)
- Finance Master Data (GL, Cost Center, Profit Center)
- Data Replication Framework (DRF)
- BRF+ for Business Rules
- Consolidation & Mass Processing

## Business Processes

### Governed Material Master Creation

| TCode      | Step Description                                           |
| ---------- | ---------------------------------------------------------- |
| MDG_BS_MAT | Create material master change request in MDG               |
| MDGIMG     | Workflow configured via MDG Customizing                    |
| NWBC       | Approver reviews and approves change request in Fiori/NWBC |
| MDG_BS_MAT | Approved data written to MARA/MARC/MARD production tables  |
| DRFOUT     | Replicate master data to connected systems via DRF         |

### Business Partner Consolidation

| TCode     | Step Description                                         |
| --------- | -------------------------------------------------------- |
| MDG_BS_BP | Create/change business partner via MDG-BP change request |
| NWBC      | Multi-level approval workflow executed                   |
| DRFOUT    | Approved BP replicated to target ERP systems             |

## Key Transactions (TCodes)

| TCode                 | Description                                          |
| --------------------- | ---------------------------------------------------- |
| MDGIMG                | Master Data Governance Customizing (IMG)             |
| MDG_BS_MAT            | MDG Material Master governance application           |
| MDG_BS_BP             | MDG Business Partner governance application          |
| MDG_BS_FIN            | MDG Finance master data governance (GL, cost center) |
| DRFOUT                | Data Replication Framework: outbound replication run |
| USMD_SSW              | MDG Search and Select Workbench                      |
| USMD120C              | Change Request information display                   |
| USMD_VALIDATE_EDITION | Validate staging area edition                        |
| USMD_DELETE_CREQUEST  | Delete Change Request from staging                   |
| SFW5                  | Activate MDG solution/switch framework               |

## Important Database Tables

| Table           | Description                                                      |
| --------------- | ---------------------------------------------------------------- |
| USMD110         | MDG staging table for change request data (entity types)         |
| USMD210         | MDG change request item staging                                  |
| USMD110T        | MDG change request type definitions                              |
| USMD_SSW_RESULT | MDG Search result data                                           |
| MDGD_CR         | MDG change request header (workflow, status, type)               |
| MDGD_CRSTEP     | MDG change request workflow steps                                |
| DRFLOG          | Data Replication Framework execution logs                        |
| MARA            | Material master general data (target for MDG-M governed updates) |
