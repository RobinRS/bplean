---
id: grc
abbr: GRC
title: Governance, Risk & Compliance
category: technical
---

# GRC — Governance, Risk & Compliance

## Overview

SAP GRC is a suite of applications covering Access Control (user provisioning, SoD conflict detection, emergency access, role management), Risk Management (enterprise risk monitoring), Process Control (internal controls testing), and Audit Management. GRC Access Control is the most widely used component and integrates directly with SAP ABAP authorization objects to detect and remediate segregation of duties violations. It is primarily accessed via NWBC (NetWeaver Business Client) or Fiori.

## Key Topics

- Segregation of Duties (SoD) Analysis
- Access Risk Analysis (ARA)
- Emergency Access Management (EAM / Firefighter)
- Access Request Management (ARM)
- Role Management & Certification
- Business Rule Framework+ (BRF+) for Workflows
- Process Control (SOX / Internal Controls)
- Audit Management

## Business Processes

### Access Request & Provisioning

| TCode         | Step Description                                        |
| ------------- | ------------------------------------------------------- |
| NWBC          | Launch GRC Access Control via NetWeaver Business Client |
| GRCPI         | Initiate MSMP workflow for role provisioning request    |
| GRAC_BATCH_RA | Run batch risk analysis on requested roles              |
| NWBC          | Approver reviews SoD results and approves/rejects       |
| SUIM          | Verify role assignment in target ABAP system            |

### Emergency Access (Firefighter)

| TCode                | Step Description                                        |
| -------------------- | ------------------------------------------------------- |
| GRAC_SPM             | Superuser Privilege Management — assign firefighter IDs |
| NWBC                 | User logs in as Firefighter with time-limited access    |
| GRAC_SPM_LOG_DISPLAY | Review Firefighter session logs for audit               |

## Key Transactions (TCodes)

| TCode                | Description                                                   |
| -------------------- | ------------------------------------------------------------- |
| NWBC                 | NetWeaver Business Client — main GRC launchpad                |
| GRAC_SPM             | Superuser Privilege Management (Emergency Access)             |
| GRAC_BATCH_RA        | Batch Risk Analysis for SoD conflicts                         |
| GRAC_SPM_LOG_DISPLAY | Display Firefighter session logs                              |
| GRAC_SPM_CLEANUP     | Clean up EAM application data                                 |
| MSMP                 | Multi Stage Multi Path workflow configuration                 |
| GRAC_UPLOAD_MIT_ASGN | Upload mitigation control assignments                         |
| MDGIMG               | GRC customizing (also used in MDG context)                    |
| SPRO                 | GRC configuration via IMG                                     |
| SU01                 | SAP User Maintenance (integration point for GRC provisioning) |

## Important Database Tables

| Table            | Description                                             |
| ---------------- | ------------------------------------------------------- |
| GRACSODRULE      | SoD rules — conflicting function combinations           |
| GRACSODRISK      | SoD risks identified per user/role                      |
| GRACFUNC         | GRC function definitions (business function to TCodes)  |
| GRACROLELOG      | Role assignment log for audit trail                     |
| GRACTASKEXECSTMP | Timestamp of last background synchronization jobs       |
| GRFNMWSCONFIG    | MSMP workflow configuration settings                    |
| GRACMITIGATION   | Mitigation control definitions                          |
| AGR_USERS        | ABAP role-to-user assignments (native SAP, used by GRC) |
