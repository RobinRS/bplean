---
id: ewm
abbr: EWM
title: Extended Warehouse Management
category: logistics
---

# EWM — Extended Warehouse Management

## Overview

SAP Extended Warehouse Management (EWM) provides sophisticated warehouse operations capabilities beyond the classic WM module. It handles complex storage strategies, wave management, labor management, and yard management.

Key areas include **Putaway Strategies**, **Wave Picking**, **Handling Units**, **Yard Management**, **Resource Management**, and **Integration with PP/SD/MM**.

EWM is used by warehouse managers, floor supervisors, forklift operators (via RF terminals), and logistics planners.

## Key Topics

- Putaway Strategies
- Wave Picking
- Handling Units
- Yard Mgmt
- Resource Mgmt
- RF Framework
- Cross-Docking

## Business Processes

### Inbound Warehouse Process

| TCode        | Step Description              |
| ------------ | ----------------------------- |
| /SCWM/TO_INP | Create Inbound Transfer Order |
| /SCWM/MON    | Monitor Warehouse Tasks       |
| /SCWM/HU     | Manage Handling Units         |

## Key Transactions (TCodes)

| TCode        | Description                     |
| ------------ | ------------------------------- |
| /SCWM/MON    | Warehouse Monitor               |
| /SCWM/PRDI   | Product Master                  |
| /SCWM/TO_INP | Create Transfer Order (Inbound) |
| /SCWM/PACK   | Packing Workbench               |
| /SCWM/WAVE   | Wave Management                 |
| /SCWM/HU     | Handling Unit Management        |
| /SCWM/YARD   | Yard Management                 |
| /SCWM/WHO    | Warehouse Order                 |
| /SCWM/RFUI   | RF Framework                    |

## Important Database Tables

| Table            | Description                       |
| ---------------- | --------------------------------- |
| /SCWM/ORDIM_C    | EWM: Active Warehouse Task        |
| /SCWM/QUAN       | EWM: Quant (Stock at Storage Bin) |
| /SCWM/LGPLA      | EWM: Storage Bin                  |
| /SCWM/HU_HEADER  | EWM: Handling Unit Header         |
| /SCDL/DB_PROCH_I | EWM: Process Orders Header        |
