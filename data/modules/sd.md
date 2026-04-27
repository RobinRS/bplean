---
id: sd
abbr: SD
title: Sales & Distribution
category: logistics
---

# SD — Sales & Distribution

## Overview

SAP Sales & Distribution (SD) manages the entire order-to-cash process. Starting from customer inquiry and quotation, through sales orders, shipping, and billing, SD integrates with MM (inventory), FI (accounting), and CO (profitability).

Key areas include **Sales Order Management**, **Shipping & Delivery**, **Billing**, **Pricing Conditions**, and **Credit Management**.

SD is used by sales representatives, billing clerks, shipping coordinators, and customer service teams.

## Key Topics

- Sales Orders
- Delivery
- Billing
- Pricing Conditions
- Credit Mgmt
- Customer Master
- Returns
- Rebates

## Business Processes

### Order-to-Cash (O2C)

| TCode | Step Description         |
| ----- | ------------------------ |
| VA21  | Create Quotation         |
| VA01  | Create Sales Order       |
| VL01N | Create Outbound Delivery |
| VF01  | Create Billing Document  |
| F28   | Post Incoming Payment    |

## Key Transactions (TCodes)

| TCode | Description                       |
| ----- | --------------------------------- |
| VA01  | Create Sales Order                |
| VA02  | Change Sales Order                |
| VA03  | Display Sales Order               |
| VL01N | Create Outbound Delivery          |
| VF01  | Create Billing Document           |
| VF02  | Change Billing Document           |
| VK11  | Create Condition Record (Pricing) |
| VD01  | Create Customer (Sales)           |
| VA21  | Create Quotation                  |
| VL10A | Delivery Due List                 |
| VF04  | Billing Due List                  |
| FD32  | Customer Credit Master            |

## Important Database Tables

| Table | Description                       |
| ----- | --------------------------------- |
| VBAK  | Sales Document Header Data        |
| VBAP  | Sales Document Item Data          |
| VBFA  | Sales Document Flow               |
| LIKP  | SD Document: Delivery Header Data |
| LIPS  | SD Document: Delivery Item Data   |
| VBRK  | Billing Document Header           |
| VBRP  | Billing Document Item             |
| KNA1  | General Data in Customer Master   |
| KNVV  | Customer Master Sales Data        |
| KONV  | Conditions (Transaction Data)     |
