---
id: pp
abbr: PP
title: Production Planning
category: logistics
---

# PP — Production Planning

## Overview

SAP Production Planning (PP) covers manufacturing processes — from material requirements planning through shop floor execution. It integrates with MM for materials, SD for demand, and CO for cost tracking.

Key areas include **Material Requirements Planning** (MRP), **Production Orders**, **Bills of Materials** (BOM), **Work Centers**, **Routings**, and **Capacity Planning**.

PP is used by production planners, plant controllers, shop floor supervisors, and demand planners.

## Key Topics

- MRP
- Production Orders
- Bills of Material
- Work Centers
- Routings
- Capacity Planning
- Shop Floor Control

## Business Processes

### Plan-to-Produce

| TCode | Step Description             |
| ----- | ---------------------------- |
| MD01  | Run MRP (Plant Level)        |
| MD11  | Create Planned Order         |
| CO01  | Create Production Order      |
| CO11N | Confirm Production Operation |
| MIGO  | Post Goods Issue / Receipt   |

## Key Transactions (TCodes)

| TCode | Description                         |
| ----- | ----------------------------------- |
| MD01  | Run MRP (Plant Level)               |
| MD04  | Display Stock/Requirements List     |
| MD11  | Create Planned Order                |
| CO01  | Create Production Order             |
| CO11N | Confirm Production Order Operation  |
| CS01  | Create Bill of Material             |
| CR01  | Create Work Center                  |
| CA01  | Create Routing                      |
| COOIS | Production Order Information System |
| MD06  | MRP Exception Messages              |

## Important Database Tables

| Table | Description                 |
| ----- | --------------------------- |
| MAST  | Material to BOM Link        |
| STKO  | BOM Header                  |
| STPO  | BOM Item                    |
| CRHD  | Work Center Header          |
| AFKO  | Order Header Data PP Orders |
| AFPO  | Order Item                  |
| PLKO  | Routing: Header             |
| PLPO  | Routing: Operation          |
