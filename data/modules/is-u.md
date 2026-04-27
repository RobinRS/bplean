---
id: is-u
abbr: IS_U
title: IS-U (Industry Solution: Utilities)
category: technical
---

# IS_U — IS-U (Industry Solution: Utilities)

## Overview

SAP IS-U (Industry Solution for Utilities) is the specialized SAP module for electricity, gas, water, and waste disposal utility companies. It covers the full customer contract-to-cash cycle for utilities: device management (meters), meter reading, billing and invoicing, dunning, and customer service. IS-U is deeply integrated with FI-CA (Contract Accounts Receivable/Payable) for mass utility billing and with the broader SAP for Utilities portfolio including AMI (smart metering) integration.

## Key Topics

- Device & Installation Management (Meters)
- Meter Reading (MR documents, MR orders)
- Billing (Rate determination, billing runs)
- Invoicing & Print Documents
- Contract Accounts Receivable (FI-CA)
- Move-In / Move-Out Processing
- Customer Service in Utilities
- Smart Metering (MDM) Integration

## Business Processes

### Move-In Process (New Connection)

| TCode | Step Description                                  |
| ----- | ------------------------------------------------- |
| ES32  | Create Service Installation / connection object   |
| EC50E | Create Move-In document (customer connects)       |
| EC52  | Execute Move-In (create contract, install device) |
| EA00  | Test billing for new installation                 |

### Meter-to-Cash (Billing Cycle)

| TCode | Step Description                                |
| ----- | ----------------------------------------------- |
| EL30  | Plan meter reading orders                       |
| EL26  | Enter meter reading results                     |
| FPBI  | Run billing (FI-CA billing transaction)         |
| FP03  | Display account in FI-CA                        |
| FPY1  | Run payment program for FI-CA incoming payments |

## Key Transactions (TCodes)

| TCode  | Description                     |
| ------ | ------------------------------- |
| EC50E  | Create Move-In document         |
| EC51E  | Change Move-In document         |
| EC60   | Create Move-Out document        |
| EA00   | Test Billing of a Contract      |
| EL26   | Enter Meter Reading Results     |
| EL30   | Plan Meter Reading Orders       |
| ES32   | Create Service Installation     |
| FP03   | Display Account (FI-CA)         |
| FPBI   | Run Billing in IS-U (FI-CA)     |
| FPY1   | Incoming Payment Run (FI-CA)    |
| FKKINV | Create Invoice Document (FI-CA) |

## Important Database Tables

| Table  | Description                                                |
| ------ | ---------------------------------------------------------- |
| EANL   | Installation master data (meter point, connection object)  |
| EANLH  | Installation with rate category and meter reading unit     |
| EVER   | Contract data (customer contract for utility supply)       |
| ETTIFN | Installation facts — normal registers/meter configurations |
| EASTS  | Installation with logical register data                    |
| EABL   | Meter reading data (reading values and dates)              |
| DFKKOP | FI-CA open item data (utility billing line items)          |
| FKKVKP | FI-CA contract account master data                         |
