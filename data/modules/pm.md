---
id: pm
abbr: PM
title: Plant Maintenance
category: logistics
---

# PM — Plant Maintenance

## Overview

SAP Plant Maintenance (PM) manages the maintenance of technical objects — equipment, functional locations, and their components. It covers preventive maintenance planning, breakdown management, and maintenance order execution.

Key areas include **Functional Locations**, **Equipment Master**, **Maintenance Orders**, **Maintenance Plans** (PM schedules), and **Notifications**.

PM is used by maintenance planners, technicians, and plant managers to minimise downtime and optimise maintenance costs.

## Key Topics

- Functional Locations
- Equipment Master
- Maintenance Orders
- Preventive Maintenance
- Notifications
- Measuring Points

## Business Processes

### Corrective Maintenance

| TCode | Step Description          |
| ----- | ------------------------- |
| IW21  | Create PM Notification    |
| IW31  | Create Maintenance Order  |
| IW41  | Confirm Maintenance Order |
| IW65  | Print Shop Papers         |

## Key Transactions (TCodes)

| TCode | Description                      |
| ----- | -------------------------------- |
| IL01  | Create Functional Location       |
| IE01  | Create Equipment                 |
| IW21  | Create PM Notification           |
| IW31  | Create Maintenance Order         |
| IW41  | Confirm Maintenance Order        |
| IP01  | Create Maintenance Plan          |
| IP10  | Schedule Maintenance Plan        |
| IW38  | Change Maintenance Orders (List) |
| IW65  | PM Orders: Print Shop Papers     |

## Important Database Tables

| Table | Description           |
| ----- | --------------------- |
| EQUI  | Equipment Master Data |
| IFLOT | Functional Location   |
| QMEL  | Notification Header   |
| AUFK  | Order Master Data     |
| MHIO  | Maintenance Plan Item |
