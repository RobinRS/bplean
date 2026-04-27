---
id: bw
abbr: BW
title: Business Warehouse / BW4HANA
category: analytics
---

# BW — Business Warehouse / BW4HANA

## Overview

SAP BW (Business Warehouse), now evolved into SAP BW/4HANA, is SAP's enterprise data warehousing platform for analytical reporting and business intelligence. It extracts, transforms, and loads (ETL) data from SAP and non-SAP sources into InfoProviders (ADSOs, CompositeProviders), then exposes it via BEx queries, Analysis for Office, or SAC (SAP Analytics Cloud). BW/4HANA is the HANA-optimized successor, removing legacy objects (InfoCubes, MultiProviders) in favor of ADSOs.

## Key Topics

- Data Modeling (ADSOs, CompositeProviders, InfoObjects)
- ETL: DataSources, Transformations, Data Transfer Processes
- Process Chains (Scheduling & Automation)
- BEx Query Designer & Analyzer
- Open Hub / Data Extraction
- SAP Analytics Cloud Integration
- BW/4HANA Migration & Simplification
- Performance Tuning & HANA Optimization

## Business Processes

### Data Loading (ETL Pipeline)

| TCode | Step Description                                        |
| ----- | ------------------------------------------------------- |
| RSA1  | DW Workbench: create DataSource, transformations, DTPs  |
| RSA3  | DataSource extractor checker (verify source data)       |
| RSPC  | Maintain and schedule Process Chain for automated loads |
| RSMON | Monitor data load requests and error handling           |

### Query & Reporting

| TCode   | Step Description                                  |
| ------- | ------------------------------------------------- |
| RSDCUBE | Display/maintain InfoProvider (cube/ADSO)         |
| RSRT    | Query Monitor — execute and debug BEx queries     |
| RSA1    | Maintain BEx query via Query Designer integration |

## Key Transactions (TCodes)

| TCode    | Description                                              |
| -------- | -------------------------------------------------------- |
| RSA1     | Data Warehousing Workbench (modeling, administration)    |
| RSRT     | Query Monitor (execute/debug BEx queries)                |
| RSDCUBE  | InfoCube/ADSO editing and maintenance                    |
| RSPC     | Process Chain maintenance and scheduling                 |
| RSMON    | Data load monitoring (request monitor)                   |
| RSA3     | Extractor Checker — test DataSource extraction           |
| RSA5     | Install Business Content (preconfigured DataSources)     |
| RSA6     | Maintain DataSources in source system                    |
| RSPCM    | Monitor Process Chains (status overview)                 |
| RSMRT    | Metadata Remodeling Toolbox                              |
| RSORBCT  | Transfer BI content objects                              |
| RSB4HTRF | BW/4HANA Transfer Tool (migrate legacy objects to ADSOs) |

## Important Database Tables

| Table     | Description                                                    |
| --------- | -------------------------------------------------------------- |
| RSDIOBJ   | Directory of all InfoObjects (characteristics and key figures) |
| RSDCUBE   | InfoProvider (InfoCube/ADSO) definitions                       |
| RSPCCHAIN | Process chain definitions                                      |
| RSBKDTP   | Data Transfer Process (DTP) header data                        |
| RSDODSO   | DataStore Object (DSO/ADSO) definitions                        |
| RSTSODS   | DataStore Object status and activation info                    |
| RSRREPDIR | Directory of BEx query definitions                             |
| ROOSOURCE | DataSource definitions in the source system                    |
