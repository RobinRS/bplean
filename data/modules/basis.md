---
id: basis
abbr: BASIS
title: Basis / Administration
category: technical
---

# BASIS — Basis / Administration

## Overview

SAP Basis (now called SAP Technology Platform) covers the technical administration of the SAP system landscape. Basis administrators (SAP Admins) ensure the platform is available, performant, and secure.

Key areas include **System Landscape & Architecture**, **SAP HANA Administration**, **Transport Management System (TMS)**, **User Administration & Authorizations**, **Background Processing**, **System Monitoring**, and **Performance Tuning**.

Basis is used by SAP system administrators, security administrators, and infrastructure engineers.

## Key Topics

- System Landscape
- HANA Architecture
- Transport Mgmt
- User Administration
- Authorizations
- Background Jobs
- System Monitoring
- Performance Tuning

## Business Processes

### Transport Lifecycle (STMS)

| TCode | Step Description                   |
| ----- | ---------------------------------- |
| SE38  | Developer creates/changes object   |
| STMS  | Release & import transport request |
| SM37  | Monitor background import jobs     |
| ST22  | Analyse any resulting short dumps  |

## Key Transactions (TCodes)

| TCode | Description                       |
| ----- | --------------------------------- |
| SM21  | System Log                        |
| SM37  | Background Job Overview           |
| SM50  | Process Overview (Work Processes) |
| SM66  | Global Work Process Overview      |
| SU01  | User Maintenance                  |
| SU24  | Auth Object Check Indicator       |
| PFCG  | Role Maintenance                  |
| STMS  | Transport Management System       |
| SE06  | Set Up System Change Options      |
| RZ20  | CCMS Alert Monitoring             |
| ST22  | ABAP Short Dump Analysis          |
| AL11  | Display SAP Directories           |

## Important Database Tables

| Table     | Description                  |
| --------- | ---------------------------- |
| USR02     | Logon Data (Kernel-Side Use) |
| AGR_USERS | Assignment of Roles to Users |
| TBTCO     | Job Status Overview Table    |
| E070      | Transport Request Headers    |
| SNAP      | ABAP Short Dump Data         |
