---
id: pi-po
abbr: PI_PO
title: Process Integration / Process Orchestration
category: integration
---

# PI_PO — Process Integration / Process Orchestration

## Overview

SAP PI (Process Integration) and its successor SAP PO (Process Orchestration) are SAP's middleware/ESB platforms for message-based integration between SAP and non-SAP systems. PI/PO handles message routing, transformation (mappings), protocol adaptation (SOAP, HTTP, JDBC, RFC, IDoc), and B2B connectivity. It uses the Integration Directory (ID) and Enterprise Services Repository (ESR/IR) for configuration. In S/4HANA cloud environments, PI/PO is being replaced by SAP Integration Suite (CPI).

## Key Topics

- Integration Directory (ID) & Enterprise Services Repository (ESR)
- Message Monitoring & Error Handling
- IDoc/RFC/SOAP/HTTP Adapters
- Message Mappings (XSLT, Java, Graphical)
- BPM (Business Process Monitoring)
- Advanced Adapter Engine (AAE)
- Alert Framework
- Migration to SAP Integration Suite (CPI)

## Business Processes

### IDoc-to-File Integration

| TCode     | Step Description                                                   |
| --------- | ------------------------------------------------------------------ |
| SXMB_IFR  | Enterprise Services Builder — define message interfaces & mappings |
| SXMB_ADM  | Integration Engine Admin — configure business system routing       |
| SXMB_MONI | Monitor message processing and troubleshoot errors                 |
| SMQ1      | Outbound queue monitor (ensure IDoc delivery)                      |

### Web Service (SOAP) Integration

| TCode       | Step Description                                   |
| ----------- | -------------------------------------------------- |
| SXMB_IFR    | Create service interface in ESR                    |
| SOAMANAGER  | Activate and configure SOAP services on ABAP stack |
| SXMB_MONI   | Monitor inbound/outbound SOAP messages             |
| SXI_MONITOR | Extended XI message monitoring                     |

## Key Transactions (TCodes)

| TCode         | Description                                                |
| ------------- | ---------------------------------------------------------- |
| SXMB_MONI     | Integration Engine Monitoring (message status, errors)     |
| SXMB_IFR      | Enterprise Services Builder (formerly Integration Builder) |
| SXMB_ADM      | Integration Engine Administration (routing rules, queues)  |
| SXI_MONITOR   | Extended message monitor for processed XML messages        |
| SXI_CACHE     | PI Runtime Cache (refresh after config changes)            |
| SMQ1          | Outbound qRFC Queue Monitor                                |
| SMQ2          | Inbound qRFC Queue Monitor                                 |
| SOAMANAGER    | Web Service / SOAP Service configuration                   |
| SPROXY        | ABAP Service Provider — generate proxy objects from WSDL   |
| SWFVISU       | BPM Process Visualization                                  |
| SXMB_MONI_BPE | Business Process Engine (BPE) monitoring                   |

## Important Database Tables

| Table          | Description                                                    |
| -------------- | -------------------------------------------------------------- |
| SXMSPMAST      | Integration Engine message queue master (status, timestamps)   |
| SXMSPEMAS      | Enhanced message queue master (interfaces, systems)            |
| SXMSCLUP       | XMB property cluster — payload/attachment storage (persistent) |
| SXMSCLUR       | XMB property cluster — payload storage (runtime)               |
| SXMSPERROR     | Integration Engine error details per message                   |
| SXMSHOLD       | Messages placed on hold in integration engine                  |
| SXI_CACHE_STAT | PI cache status and synchronization data                       |
| IDOCREL        | IDoc-to-XI message relationship table                          |
