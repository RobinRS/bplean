---
id: crm
abbr: CRM
title: Customer Relationship Management (On-Premise)
category: integration
---

# CRM — Customer Relationship Management (On-Premise)

## Overview

SAP CRM (Customer Relationship Management) on-premise is SAP's full-suite CRM platform covering sales force automation, marketing, service management, and interaction center. It uses a unique business transaction model (CRMD_ORDER) where all document types — opportunities, leads, sales orders, service tickets, activities — share a common object model accessed via generic GUIDs. On-premise SAP CRM is being succeeded by SAP C/4HANA (now SAP CX), but many enterprises still run SAP CRM 7.0.

## Key Topics

- Business Transactions (Opportunities, Quotes, Sales Orders)
- Account & Contact Management
- Activity Management (Calls, Visits, Tasks)
- Marketing Campaigns & Segmentation
- Service Management (Cases, Service Orders)
- Interaction Center (IC WebClient)
- Partner Functions & Org Determination
- CRM-ERP Integration (middleware, R/3 adapter)

## Business Processes

### Lead-to-Order (Sales Process)

| TCode           | Step Description                              |
| --------------- | --------------------------------------------- |
| CRMD_ORDER      | Create Lead or Opportunity in CRM             |
| CRMD_ORDER      | Convert opportunity to Quotation              |
| CRMD_ORDER      | Create CRM Sales Order (replicates to ERP SD) |
| CRM_DNO_MONITOR | Monitor transaction status and replications   |

### Service Request Management

| TCode           | Step Description                        |
| --------------- | --------------------------------------- |
| CRMD_ORDER      | Create Service Request / Case           |
| CRMD_BUS2000126 | Maintain Activity (call/follow-up task) |
| CRM_DNO_MONITOR | Monitor service transaction status      |
| CRMD_ORDER      | Complete and close service request      |

## Key Transactions (TCodes)

| TCode           | Description                                                   |
| --------------- | ------------------------------------------------------------- |
| CRMD_ORDER      | CRM Business Transaction — main transaction for all doc types |
| CRMD_BUS2000126 | Maintain CRM Activities (calls, visits, tasks)                |
| CRM_DNO_MONITOR | CRM Transaction Monitor (status, errors)                      |
| CRMD_ACCOUNT    | Account management (business partner in CRM)                  |
| CRMD_PROD       | Product/catalog maintenance in CRM                            |
| SMW01           | BDoc Monitor (CRM middleware monitoring)                      |
| R3AC1           | R/3 Adapter — object filter for CRM-ERP replication           |
| SMOEAC          | CRM Middleware: Publish/Subscribe subscriptions               |
| BP              | Business Partner maintenance                                  |
| CRMD_MKTPL      | Marketing Planner — campaign management                       |

## Important Database Tables

| Table            | Description                                                     |
| ---------------- | --------------------------------------------------------------- |
| CRMD_ORDERADM_H  | Business transaction header (GUID, type, number, status)        |
| CRMD_ORDERADM_I  | Business transaction item data                                  |
| CRMD_LINK        | Transaction set links (header-item-component relationships)     |
| CRMD_PARTNER     | Partner functions assigned to transactions                      |
| SCAPPTSEG        | Date segments for CRM documents (validity dates, schedule)      |
| CRMD_SALES       | Sales-specific data for CRM transaction                         |
| CRMD_ORDER_INDEX | Index for fast search of transactions by partner/product        |
| CRMM_BUT000      | Business partner general data in CRM (synchronized from BUT000) |
