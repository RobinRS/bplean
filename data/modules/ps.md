---
id: ps
abbr: PS
title: Project System
category: finance
---

# PS — Project System

## Overview

SAP Project System (PS) manages complex, multi-phase projects. It provides structure via Work Breakdown Structures (WBS) and networks (activities/relationships), and integrates with FI/CO for cost control, SD for billing, and MM/PP for procurement and production.

Key areas include **WBS Elements**, **Networks**, **Project Budgeting**, **Cost Planning**, **Resource Planning**, and **Milestone Billing**.

PS is used by project managers, project controllers, and resource planners in engineering, construction, and professional services industries.

## Key Topics

- WBS Elements
- Networks
- Project Budgets
- Cost Planning
- Milestone Billing
- Resource Planning
- Earned Value

## Business Processes

### Project Lifecycle

| TCode | Step Description                       |
| ----- | -------------------------------------- |
| CJ20N | Project Builder — create WBS & network |
| CJ30  | Approve Original Budget                |
| CJ40  | Plan Costs on WBS                      |
| CJ88  | Settle Project Costs                   |

## Key Transactions (TCodes)

| TCode | Description                 |
| ----- | --------------------------- |
| CJ01  | Create WBS Element          |
| CJ20N | Project Builder             |
| CJ30  | Display Original Budget     |
| CJ40  | Change Plan for WBS Element |
| CN01  | Create Network              |
| CJ88  | Settle Projects             |
| CNS41 | Project Information System  |

## Important Database Tables

| Table | Description                            |
| ----- | -------------------------------------- |
| PROJ  | Project Definition                     |
| PRPS  | WBS (Work Breakdown Structure) Element |
| AUFK  | Order Master Data (Networks)           |
| BPGE  | Budget (Overall)                       |
