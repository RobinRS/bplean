---
id: fiori
abbr: FIORI
title: SAP Fiori / UX Platform
category: technical
---

# FIORI — SAP Fiori / UX Platform

## Overview

SAP Fiori is SAP's UX design system and launchpad framework, built on SAPUI5 (JavaScript/HTML5). From a technical perspective, Fiori apps are OData-based services built using the SAP Gateway framework, exposed via the /IWFND/ and /IWBEP/ namespaces on the ABAP backend. Administrators configure the Fiori Launchpad (FLP), manage app tiles/roles/catalogs, activate OData services, and troubleshoot via the Gateway Error Log. Fiori is the default UX for S/4HANA and replaces traditional SAP GUI for end users.

## Key Topics

- SAPUI5 Framework & Fiori Design System
- SAP Gateway & OData Service Development (SEGW)
- Fiori Launchpad (FLP) Configuration
- Semantic Objects & Navigation Targets
- Fiori App Roles, Catalogs & Groups
- Custom Fiori App Development
- Fiori Elements (List Report, Object Page)
- Troubleshooting Gateway / OData errors

## Business Processes

### Activating a Fiori App (Admin)

| TCode                | Step Description                                |
| -------------------- | ----------------------------------------------- |
| /IWFND/MAINT_SERVICE | Activate OData service for the Fiori app        |
| PFCG                 | Create/assign Fiori roles and catalogs to users |
| /UI2/FLP             | Test Fiori Launchpad tile availability for user |
| /IWFND/ERROR_LOG     | Check Gateway error log if app fails            |

### Custom OData Service Development

| TCode                | Step Description                                |
| -------------------- | ----------------------------------------------- |
| SEGW                 | Create OData service in Gateway Service Builder |
| SEGW                 | Define entity types, properties, associations   |
| SEGW                 | Generate service and implement ABAP DPC methods |
| /IWFND/MAINT_SERVICE | Register and activate service on Gateway hub    |
| /IWFND/GW_CLIENT     | Test OData service responses                    |

## Key Transactions (TCodes)

| TCode                | Description                                                |
| -------------------- | ---------------------------------------------------------- |
| SEGW                 | Gateway Service Builder — create/maintain OData services   |
| /IWFND/MAINT_SERVICE | Activate/register OData services on Gateway hub            |
| /IWFND/ERROR_LOG     | Gateway Error Log — troubleshoot OData errors              |
| /IWFND/GW_CLIENT     | Gateway Client — test OData calls directly                 |
| /UI2/FLP             | Fiori Launchpad — user tile configuration test             |
| /UI2/GW_ACTIVATE     | Activate Gateway services                                  |
| /UI2/GW_SYS_ALIAS    | Configure SAP system aliases for backend connection        |
| /UI2/SEMOBJ          | Define Semantic Objects for Fiori navigation               |
| PFCG                 | Role maintenance — assign Fiori catalogs/groups            |
| SICF                 | HTTP Service maintenance (activate Fiori/SAPUI5 ICF nodes) |

## Important Database Tables

| Table              | Description                                                        |
| ------------------ | ------------------------------------------------------------------ |
| /IWFND/I_SRV_MAP   | Gateway service mapping (service to backend system)                |
| /IWFND/D_CATALOG   | OData service catalog entries                                      |
| /IWBEP/I_SBD_ANNOT | OData service annotation data                                      |
| ICFINSTACT         | Active ICF service nodes (includes Fiori/UI2 services)             |
| /UI2/CHIPS         | Fiori Launchpad chip/tile definitions                              |
| /UI2/FLPCA         | Fiori Launchpad catalog assignments                                |
| TADIR              | Repository object directory (holds SEGW-generated service objects) |
| /IWFND/ERROR_LOG   | Runtime Gateway error log table                                    |
