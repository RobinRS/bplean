---
id: cs
abbr: CS
title: Customer Service (Service Management)
category: logistics
---

# CS — Customer Service (Service Management)

## Overview

SAP CS (Customer Service), also called SM (Service Management), handles the full lifecycle of after-sales service: service notifications, service orders, repair orders, warranties, service contracts, and billing. It integrates tightly with PM (Plant Maintenance) for the internal maintenance perspective and with SD for customer billing and contract management. CS is the customer-facing counterpart to PM.

## Key Topics

- Service Notifications & Problem Reporting
- Service Orders & Task Lists
- Warranties & Service Contracts
- Repair Orders & Returns (RMA)
- Resource & Parts Planning
- Service Confirmation & Time Booking
- Billing of Service Activities
- Customer Equipment Management

## Business Processes

### Incident-to-Resolution

| TCode | Step Description                                     |
| ----- | ---------------------------------------------------- |
| IW51  | Create Service Notification (customer reports issue) |
| IW52  | Change Notification — assign priority, add tasks     |
| IW31  | Create Service Order from notification               |
| IW41  | Confirm service activity (labor, materials used)     |
| IW32  | Technical completion of service order                |
| VA01  | Create billing request / debit memo for customer     |

### Service Contract Management

| TCode | Step Description                                       |
| ----- | ------------------------------------------------------ |
| VA41  | Create Service Contract (SD contract type SC)          |
| IW51  | Log notification against contract-covered equipment    |
| IW31  | Create service order — system checks contract coverage |
| VF01  | Create periodic billing from service contract          |

## Key Transactions (TCodes)

| TCode | Description                                         |
| ----- | --------------------------------------------------- |
| IW51  | Create Service Notification                         |
| IW52  | Change Service Notification                         |
| IW53  | Display Service Notification                        |
| IW31  | Create Service Order                                |
| IW32  | Change Service Order                                |
| IW41  | Confirm Service Activities (time/materials)         |
| VA41  | Create Service Contract (SD)                        |
| IW70  | Print Service Notifications                         |
| IW72  | Print Service Order Confirmation                    |
| VF01  | Create Billing Document for Service                 |
| IE01  | Create Customer Equipment                           |
| IE05  | Change Equipment (set customer/functional location) |

## Important Database Tables

| Table  | Description                                                          |
| ------ | -------------------------------------------------------------------- |
| QMEL   | Service notification header (notification type, date, text)          |
| VIQMEL | Extended notification view (join of QMEL, QMIH, ILOA) with equipment |
| QMFE   | Notification items (malfunction symptoms)                            |
| QMMA   | Notification activities / tasks                                      |
| AUFK   | Service order header (shared with PM orders)                         |
| AFKO   | Order header — production/service scheduling data                    |
| VBAK   | Sales/Service contract header (SD)                                   |
| EQUI   | Equipment master (functional and customer-installed)                 |
