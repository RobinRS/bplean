---
id: abap
abbr: ABAP
title: ABAP Development
category: technical
---

# ABAP — ABAP Development

## Overview

ABAP (Advanced Business Application Programming) is SAP's proprietary programming language. Modern ABAP supports object-oriented programming, functional constructs, Core Data Services (CDS) for in-database processing, and tight integration with SAP HANA.

Key areas include **ABAP Syntax & Data Types**, **Object-Oriented ABAP (OOABAP)**, **Open SQL & ABAP CDS**, **ABAP RESTful Application Programming Model (RAP)**, **Function Modules & BAPIs**, and **ABAP Unit Testing**.

ABAP is used by SAP custom development teams to build reports, interfaces, enhancements, Fiori apps, and integrations.

## Key Topics

- ABAP Syntax
- Object-Oriented ABAP
- Open SQL
- CDS Views
- RAP / Fiori
- BAPI / RFC
- ABAP Unit Tests
- ABAP in Eclipse (ADT)

## Business Processes

### ABAP Development Workflow

| TCode | Step Description               |
| ----- | ------------------------------ |
| SE38  | Write / edit ABAP program      |
| SE11  | Define data dictionary objects |
| SE24  | Build / maintain ABAP class    |
| ST05  | SQL performance trace          |
| STMS  | Transport to next system       |

## Key Transactions (TCodes)

| TCode | Description                     |
| ----- | ------------------------------- |
| SE38  | ABAP Editor                     |
| SE24  | Class Builder                   |
| SE11  | ABAP Dictionary (tables, types) |
| SE37  | Function Builder                |
| SE80  | Object Navigator                |
| ST05  | Performance Trace (SQL)         |
| SM30  | Maintain Table Views            |
| STMS  | Transport Management System     |
| SE16N | General Table Display           |
| SAT   | ABAP Trace (Runtime Analysis)   |

## Important Database Tables

| Table   | Description                          |
| ------- | ------------------------------------ |
| TADIR   | Directory of Repository Objects      |
| TRDIR   | System Program Directory             |
| DD02L   | SAP Tables                           |
| DD03L   | Table Fields                         |
| E071    | Object Entries of Transport Requests |
| REPOSRC | ABAP Source Code                     |
