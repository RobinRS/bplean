---
id: hcm
abbr: HCM
title: Human Capital Management
category: hr
---

# HCM — Human Capital Management

## Overview

SAP Human Capital Management (HCM), formerly HR, manages the entire employee lifecycle — from hiring to payroll to retirement. It covers organizational management, personnel administration, time management, payroll, and talent management.

Key areas include **Personnel Administration** (PA), **Organisational Management** (OM), **Time Management**, **Payroll**, and **Training & Events**.

HCM is used by HR business partners, payroll specialists, time administrators, and talent management professionals.

## Key Topics

- Personnel Admin
- Org Management
- Payroll
- Time Management
- Benefits
- E-Recruiting
- Training & Events

## Business Processes

### Hire-to-Retire

| TCode         | Step Description                |
| ------------- | ------------------------------- |
| PA40          | Personnel Action: Hire Employee |
| PA30          | Maintain HR Master Data         |
| PT60          | Run Time Evaluation             |
| PC00_M99_CWTR | Start Payroll                   |
| PA40          | Personnel Action: Termination   |

## Key Transactions (TCodes)

| TCode          | Description                          |
| -------------- | ------------------------------------ |
| PA20           | Display HR Master Data               |
| PA30           | Maintain HR Master Data              |
| PA40           | Personnel Actions (Hiring, Transfer) |
| PP01           | Maintain Object (Org Mgmt)           |
| PPOCE          | Create Org Structure                 |
| PT60           | Time Evaluation                      |
| PT61           | Time Statement                       |
| PC00_M99_CWTR  | Start Payroll                        |
| PE51           | HR Form Editor                       |
| S_AHR_61015508 | Display Headcount                    |

## Important Database Tables

| Table   | Description                                      |
| ------- | ------------------------------------------------ |
| PA0000  | HR Master Record: Infotype 0000 (Actions)        |
| PA0001  | HR Master Record: Infotype 0001 (Org Assignment) |
| PA0002  | HR Master Record: Infotype 0002 (Personal Data)  |
| PA0008  | HR Master Record: Infotype 0008 (Basic Pay)      |
| HRP1000 | Infotype 1000 DB Table for Object                |
| HRP1001 | Infotype 1001 DB Table for Relationships         |
| T512W   | Wage Types: Permissibility per PS Grpg           |
