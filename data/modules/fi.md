---
id: fi
abbr: FI
title: Financial Accounting
category: finance
---

# FI — Financial Accounting

## Overview

SAP Financial Accounting (FI) is the core financial module that records all business transactions and provides the legal financial reporting of an organisation. It integrates with every other SAP module.

Key areas include the **General Ledger** (new G/L), **Accounts Payable** (AP), **Accounts Receivable** (AR), **Asset Accounting** (AA), and **Bank Accounting**.

FI is used by accountants, financial controllers, and auditors to ensure accurate financial records and statutory compliance.

## Key Topics

- General Ledger
- Accounts Payable
- Accounts Receivable
- Asset Accounting
- Bank Accounting
- Period-End Closing
- Foreign Currency

## Business Processes

### Record-to-Report (R2R)

| TCode | Step Description              |
| ----- | ----------------------------- |
| FB01  | Post Journal Entry            |
| F.05  | Foreign Currency Revaluation  |
| F.16  | Year-End Balance Carryforward |
| F.01  | Generate Financial Statements |

## Key Transactions (TCodes)

| TCode | Description                   |
| ----- | ----------------------------- |
| FB01  | Post Document                 |
| FB60  | Enter Vendor Invoice          |
| FB70  | Enter Customer Invoice        |
| F110  | Automatic Payment Run         |
| F28   | Post Incoming Payment         |
| FK01  | Create Vendor (Accounting)    |
| FD01  | Create Customer (Accounting)  |
| FS10N | G/L Account Balance Display   |
| F.01  | Financial Statements          |
| F.05  | Foreign Currency Revaluation  |
| F.16  | Year-End Balance Carryforward |
| AS01  | Create Asset Master           |
| ABUMN | Asset Transfer                |

## Important Database Tables

| Table | Description                            |
| ----- | -------------------------------------- |
| BKPF  | Accounting Document Header             |
| BSEG  | Accounting Document Segment            |
| SKA1  | G/L Account Master (Chart of Accounts) |
| SKB1  | G/L Account Master (Company Code)      |
| LFB1  | Vendor Master (Company Code)           |
| KNB1  | Customer Master (Company Code)         |
| ANLA  | Asset Master Record (Segment)          |
| ANLZ  | Time-Dependent Asset Allocations       |
| REGUH | Settlement Data from Payment Programme |
