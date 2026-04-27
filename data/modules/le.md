---
id: le
abbr: LE
title: Logistics Execution
category: logistics
---

# LE — Logistics Execution

## Overview

SAP LE (Logistics Execution) is the umbrella module covering outbound/inbound delivery processing, shipment management, and the integration layer between SD order fulfillment and physical warehouse/transport execution. It manages the creation and processing of deliveries (VL01N/VL02N), goods issues, packing, loading, and shipment documents. LE integrates WM, TM, and SD into a coherent goods-movement execution layer.

## Key Topics

- Outbound Delivery Processing
- Inbound Delivery Processing
- Shipment Creation & Management
- Packing & Loading
- Goods Issue Posting
- Delivery Monitoring
- Proof of Delivery (POD)
- LE-WM Integration

## Business Processes

### Order-to-Shipment (Outbound)

| TCode | Step Description                               |
| ----- | ---------------------------------------------- |
| VL10A | Collective delivery creation from sales orders |
| VL02N | Process delivery: pick qty, pack, load         |
| VT01N | Create shipment document                       |
| VT02N | Update shipment: assign deliveries, set stages |
| VL02N | Post goods issue on delivery                   |
| VI01  | Create shipment cost document                  |

### Inbound Delivery Processing

| TCode | Step Description                            |
| ----- | ------------------------------------------- |
| VL31N | Create inbound delivery (from PO)           |
| VL32N | Change inbound delivery                     |
| MIGO  | Post goods receipt against inbound delivery |

## Key Transactions (TCodes)

| TCode | Description                                                        |
| ----- | ------------------------------------------------------------------ |
| VL01N | Create Outbound Delivery with Order Reference                      |
| VL02N | Change Outbound Delivery (pick, pack, goods issue)                 |
| VL03N | Display Outbound Delivery                                          |
| VL10A | Delivery due list — collective delivery creation from sales orders |
| VL06O | Outbound Delivery Monitor                                          |
| VL06I | Inbound Delivery Monitor                                           |
| VL31N | Create Inbound Delivery                                            |
| VL32N | Change Inbound Delivery                                            |
| VT01N | Create Shipment                                                    |
| VT02N | Change Shipment                                                    |
| VT03N | Display Shipment                                                   |
| VI01  | Create Shipment Cost Document                                      |
| VI02  | Change Shipment Cost Document                                      |
| VL70  | Print Delivery Notes / Output                                      |

## Important Database Tables

| Table | Description                                                   |
| ----- | ------------------------------------------------------------- |
| LIKP  | Delivery header data (delivery number, ship-to, GI date)      |
| LIPS  | Delivery item data (material, quantity, batch, movement type) |
| VTTK  | Shipment header (shipment number, type, carrier, status)      |
| VTTP  | Shipment item — links deliveries to shipment                  |
| VTTS  | Shipment stage data (legs/stages of a multi-stop shipment)    |
| VTPA  | Shipment partners (carrier, forwarding agent)                 |
| VEPO  | Packing item data (HU items packed in delivery)               |
| VEKP  | Handling unit header data                                     |
