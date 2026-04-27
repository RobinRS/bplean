---
id: co
abbr: CO
title: Controlling
category: finance
---

# CO — Controlling

## Overview

SAP Controlling (CO) handles internal management accounting — the data needed to run the business, as opposed to FI's external statutory reporting. CO and FI are tightly integrated and share the same documents.

Key areas include **Cost Center Accounting** (CCA), **Profit Center Accounting** (PCA), **Internal Orders**, **Product Cost Controlling** (CO-PC), and **Profitability Analysis** (CO-PA).

CO is used by management accountants, cost controllers, and business analysts to track and optimise internal costs and profitability.

## Key Topics

- Cost Centers
- Profit Centers
- Internal Orders
- Product Costing
- CO-PA
- Activity Types
- Overhead Allocation

## Key Transactions (TCodes)

| TCode          | Description                        |
| -------------- | ---------------------------------- |
| KS01           | Create Cost Center                 |
| KS02           | Change Cost Center                 |
| KSB1           | Cost Center: Actual Line Items     |
| KE51           | Create Profit Center               |
| KO01           | Create Internal Order              |
| KO88           | Settle Internal Order              |
| KP06           | Change Cost Center Planning        |
| S_ALR_87013611 | Cost Centers: Actual/Plan/Variance |
| KE30           | CO-PA: Execute Report              |
| CK11N          | Create Standard Cost Estimate      |
| KSS2           | Cost Center Actual Assessment      |

## Important Database Tables

| Table   | Description                                  |
| ------- | -------------------------------------------- |
| CSKS    | Cost Center Master Data                      |
| CSLA    | Activity Master                              |
| CSKA    | Cost Elements (Chart of Accts)               |
| COSS    | CO Object: Cost Totals for Internal Postings |
| COSP    | CO Object: Cost Totals for External Postings |
| CEPC    | Profit Center Master Data Table              |
| AUFK    | Order Master Data                            |
| CE1xxxx | CO-PA Line Items (client-specific)           |
