---
id: gts
abbr: GTS
title: Global Trade Services
category: logistics
---

# GTS — Global Trade Services

## Overview

SAP GTS (Global Trade Services) is SAP's solution for international trade compliance, managing customs declarations, export/import control, embargo screening, preference determination, and letter of credit. GTS operates as a decentralized add-on server that receives feeder documents (deliveries, billing documents) from the ERP system via a plug-in and processes them through compliance checks before generating customs documents for authorities. All GTS transaction codes use the /SAPSLL/ namespace.

## Key Topics

- Customs Export & Import Declarations
- Legal Control / Export License Management
- Embargo & Denied Party Screening (SPL)
- Preference Determination (GSP, FTA)
- Bonded Warehouse Management
- Intrastat Reporting
- Letters of Credit
- GTS Feeder System Integration (ERP plug-in)

## Business Processes

### Export Customs Declaration

| TCode                | Step Description                                    |
| -------------------- | --------------------------------------------------- |
| /SAPSLL/TLER3        | Transfer delivery from ERP to GTS (plug-in trigger) |
| /SAPSLL/MENU_LEGALR3 | Access GTS area menu for customs operations         |
| /SAPSLL/CUSEXP       | Create export customs declaration                   |
| /SAPSLL/CUSEXP       | Transmit declaration to customs authority           |
| /SAPSLL/CUSEXP       | Receive clearance and update delivery               |

### Denied Party / Embargo Screening

| TCode             | Step Description                                      |
| ----------------- | ----------------------------------------------------- |
| /SAPSLL/SPL_DPS   | Maintain denied party screening list                  |
| /SAPSLL/TLER3     | Feeder triggers compliance check on document transfer |
| /SAPSLL/SPL_MATCH | Review SPL match results and release/block            |

## Key Transactions (TCodes)

| TCode                | Description                                         |
| -------------------- | --------------------------------------------------- |
| /SAPSLL/MENU_LEGALR3 | GTS Area Menu — main entry point                    |
| /SAPSLL/TLER3        | Transfer logistics documents from feeder ERP to GTS |
| /SAPSLL/CUSEXP       | Customs Export Declaration processing               |
| /SAPSLL/CUSIMP       | Customs Import Declaration processing               |
| /SAPSLL/SPL_DPS      | Denied Party Screening list maintenance             |
| /SAPSLL/LICMAN       | Export License Management                           |
| /SAPSLL/PREC         | Preference Determination (origin declaration)       |
| /SAPSLL/CUSWL        | Customs document worklist                           |
| /SAPSLL/INTRASTAT    | Intrastat reporting for EU trade statistics         |
| /SAPSLL/BWHOUSE      | Bonded Warehouse management                         |

## Important Database Tables

| Table            | Description                                          |
| ---------------- | ---------------------------------------------------- |
| /SAPSLL/TLEPR    | GTS: Processes definitions for Global Trade Services |
| /SAPSLL/TLEPAF   | GTS: Activity sequence for global trade processes    |
| /SAPSLL/COMRGN   | Commodity code / customs tariff number assignments   |
| /SAPSLL/LOCDEST  | Location master (customs offices, ports)             |
| /SAPSLL/BUSPART  | Business partner data in GTS (importers, exporters)  |
| /SAPSLL/CDPOS_11 | Customs declaration item data                        |
| /SAPSLL/CDHED_11 | Customs declaration header                           |
| /SAPSLL/SPLRES   | SPL screening results log                            |
