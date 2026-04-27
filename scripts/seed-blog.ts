import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@abap-academy.dev";

const sqlite = new Database("./data/academy.db");
const db = drizzle(sqlite, { schema });

const admin = db
  .select()
  .from(schema.users)
  .where(eq(schema.users.email, ADMIN_EMAIL))
  .get();

if (!admin) {
  console.error(`Admin user not found: ${ADMIN_EMAIL}. Run seed.ts first.`);
  process.exit(1);
}

const POSTS = [
  {
    slug: "abap-internal-tables-guide",
    title: "Internal Tables in ABAP: A Complete Guide",
    excerpt:
      "Learn the three types of internal tables (Standard, Sorted, Hashed), when to use each, and how to write efficient SELECT and LOOP statements.",
    category: "abap",
    tags: ["abap", "internal-tables", "performance"],
    contentMdx: `# Internal Tables in ABAP: A Complete Guide

Internal tables are one of the most powerful features in ABAP. They allow you to store multiple rows of data in memory and process them efficiently. Understanding when to use each type is key to writing performant ABAP programs.

## The Three Table Types

### Standard Table

The default type. Access is by index (row number) or sequential scan. Best for:
- Sequential processing with LOOP AT
- Appending and inserting rows frequently
- Small to medium data volumes

\`\`\`abap
DATA: lt_items TYPE STANDARD TABLE OF mara
             WITH DEFAULT KEY.

SELECT matnr, maktx
  FROM mara
  INTO TABLE lt_items
 WHERE mtart = 'FERT'.
\`\`\`

### Sorted Table

Kept in ascending order by key at all times. Access by partial key uses binary search. Best for:
- Frequent READ TABLE ... WITH KEY
- Processing in key order
- Ranges and intervals

\`\`\`abap
DATA: lt_sorted TYPE SORTED TABLE OF mara
               WITH UNIQUE KEY matnr.

READ TABLE lt_sorted
  WITH KEY matnr = '000000000000012345'
  INTO DATA(ls_mat)
  BINARY SEARCH.          " Implicit for sorted tables
\`\`\`

### Hashed Table

Uses a hash algorithm for O(1) lookups by full key. Best for:
- Lookup tables / dictionaries
- Large volumes with frequent point access
- No sequential processing needed

\`\`\`abap
DATA: lt_hash TYPE HASHED TABLE OF t001
              WITH UNIQUE KEY bukrs.

READ TABLE lt_hash
  WITH TABLE KEY bukrs = '1000'
  INTO DATA(ls_coco).   " Always O(1) regardless of size
\`\`\`

## Performance Tips

1. **Avoid nested LOOPs** — a nested LOOP is O(n²). Use a hashed or sorted table for the inner lookup instead.
2. **Use FIELD-SYMBOLS** — \`LOOP AT lt_items ASSIGNING FIELD-SYMBOL(<ls_item>)\` avoids copying the work area.
3. **DELETE with WHERE** — \`DELETE lt_items WHERE quantity = 0\` is faster than looping and deleting by index.
4. **COLLECT** — use it to aggregate numeric fields without writing an explicit loop + READ + MODIFY.

## Modern Inline Declarations

Since ABAP 7.40 you can declare tables inline:

\`\`\`abap
SELECT matnr, maktx
  FROM mara
  INTO TABLE @DATA(lt_materials)
 WHERE mtart = 'FERT'.

LOOP AT lt_materials ASSIGNING FIELD-SYMBOL(<ls_mat>).
  cl_demo_output=>write( <ls_mat>-maktx ).
ENDLOOP.
\`\`\`

This keeps your code concise and avoids separate TYPE declarations for simple cases.

## Summary

| Type     | Access           | Unique key | Best for               |
|----------|------------------|------------|------------------------|
| Standard | Index / scan     | No         | Sequential processing  |
| Sorted   | Binary search    | Optional   | Keyed reads + ordering |
| Hashed   | Hash (O(1))      | Required   | Large lookup tables    |

Choose the right type upfront — changing it later often requires refactoring all the access statements.`,
    published: true,
  },
  {
    slug: "understanding-abap-oop",
    title: "Object-Oriented ABAP: Classes, Interfaces, and Patterns",
    excerpt:
      "A practical introduction to ABAP OOP — from class definition to design patterns used in SAP frameworks like BOPF and RAP.",
    category: "abap",
    tags: ["abap", "oop", "design-patterns"],
    contentMdx: `# Object-Oriented ABAP: Classes, Interfaces, and Patterns

ABAP has supported object-oriented programming since release 4.6. Modern SAP development (RAP, BOPF, BAdIs) is entirely class-based. Here's what you need to know.

## Defining a Class

\`\`\`abap
CLASS lcl_invoice DEFINITION.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING iv_id TYPE vbeln,
      get_total
        RETURNING VALUE(rv_total) TYPE netwr,
      add_item
        IMPORTING iv_amount TYPE netwr.

  PRIVATE SECTION.
    DATA: mv_id    TYPE vbeln,
          mv_total TYPE netwr,
          mt_items TYPE TABLE OF netwr WITH DEFAULT KEY.
ENDCLASS.

CLASS lcl_invoice IMPLEMENTATION.
  METHOD constructor.
    mv_id = iv_id.
  ENDMETHOD.

  METHOD add_item.
    APPEND iv_amount TO mt_items.
    mv_total = mv_total + iv_amount.
  ENDMETHOD.

  METHOD get_total.
    rv_total = mv_total.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Interfaces

Interfaces define contracts — useful for dependency injection and mocking in unit tests.

\`\`\`abap
INTERFACE lif_repository.
  METHODS:
    find_by_id
      IMPORTING iv_id        TYPE vbeln
      RETURNING VALUE(ro_doc) TYPE REF TO lcl_invoice
      RAISING   cx_not_found.
ENDINTERFACE.

CLASS lcl_db_repo DEFINITION.
  PUBLIC SECTION.
    INTERFACES lif_repository.
ENDCLASS.
\`\`\`

## Key Patterns in SAP Codebases

### Factory Method

Used extensively in BOPF and utility classes:

\`\`\`abap
CLASS lcl_processor DEFINITION.
  PUBLIC SECTION.
    CLASS-METHODS create
      RETURNING VALUE(ro_instance) TYPE REF TO lcl_processor.
  PRIVATE SECTION.
    METHODS constructor.
ENDCLASS.
\`\`\`

### Singleton

The \`CREATE PRIVATE\` addition enforces single-instance access:

\`\`\`abap
CLASS lcl_config DEFINITION CREATE PRIVATE.
  PUBLIC SECTION.
    CLASS-METHODS get_instance
      RETURNING VALUE(ro_config) TYPE REF TO lcl_config.
  PRIVATE SECTION.
    CLASS-DATA mo_instance TYPE REF TO lcl_config.
ENDCLASS.

CLASS lcl_config IMPLEMENTATION.
  METHOD get_instance.
    IF mo_instance IS INITIAL.
      mo_instance = NEW #( ).
    ENDIF.
    ro_config = mo_instance.
  ENDMETHOD.
ENDCLASS.
\`\`\`

### Dependency Injection for Unit Tests

\`\`\`abap
CLASS lcl_service DEFINITION.
  PUBLIC SECTION.
    METHODS constructor
      IMPORTING io_repo TYPE REF TO lif_repository.
  PRIVATE SECTION.
    DATA mo_repo TYPE REF TO lif_repository.
ENDCLASS.
\`\`\`

Now you can pass a mock repository in ABAP Unit tests instead of hitting the database.

## Exception Classes

Always prefer class-based exceptions over the legacy \`RAISE\` / \`MESSAGE ... RAISING\` syntax:

\`\`\`abap
CLASS cx_invoice_not_found DEFINITION
  INHERITING FROM cx_static_check.
  PUBLIC SECTION.
    METHODS constructor
      IMPORTING iv_id TYPE vbeln.
ENDCLASS.

RAISE EXCEPTION TYPE cx_invoice_not_found
  EXPORTING iv_id = lv_id.
\`\`\`

Using \`cx_static_check\` means callers are forced to handle or re-declare the exception — making error paths explicit.`,
    published: true,
  },
  {
    slug: "sap-hana-amdp-development",
    title: "Writing AMDP Procedures for SAP HANA",
    excerpt:
      "ABAP Managed Database Procedures (AMDP) let you push computation to HANA using SQLScript. Learn the syntax, limitations, and when to use them.",
    category: "hana",
    tags: ["hana", "amdp", "sqlscript", "performance"],
    contentMdx: `# Writing AMDP Procedures for SAP HANA

ABAP Managed Database Procedures (AMDP) allow ABAP developers to write SQLScript that runs natively in the SAP HANA database engine. This is the recommended approach for complex analytics that benefit from in-database processing.

## When to Use AMDP

Use AMDP when you need:
- Set-based operations on large data volumes
- Window functions (RANK, OVER PARTITION BY)
- Native HANA time-series or spatial functions
- Avoiding large data transfers between DB and application server

Do **not** use AMDP for simple CRUD — standard OpenSQL is cleaner and more portable.

## Basic AMDP Structure

\`\`\`abap
CLASS zcl_sales_analytics DEFINITION
  PUBLIC FINAL
  CREATE PUBLIC.

  PUBLIC SECTION.
    INTERFACES if_amdp_marker_hdb.

    TYPES: BEGIN OF ty_result,
             vkorg TYPE vkorg,
             revenue TYPE p DECIMALS 2,
           END OF ty_result.

    CLASS-METHODS get_top_revenue
      IMPORTING VALUE(iv_year) TYPE gjahr
      EXPORTING VALUE(et_result) TYPE TABLE OF ty_result
      RAISING   cx_amdp_error.
ENDCLASS.

CLASS zcl_sales_analytics IMPLEMENTATION.
  METHOD get_top_revenue
    BY DATABASE PROCEDURE FOR HDB
    LANGUAGE SQLSCRIPT
    OPTIONS READ-ONLY
    USING vbak vbap.

    et_result = SELECT TOP 10
                       vkorg,
                       SUM( netwr ) AS revenue
                  FROM vbak
                  JOIN vbap ON vbak.vbeln = vbap.vbeln
                 WHERE LEFT( vbak.erdat, 4 ) = :iv_year
              GROUP BY vkorg
              ORDER BY revenue DESC;
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Key Rules

1. **\`BY DATABASE PROCEDURE FOR HDB\`** — mandatory declaration
2. **\`USING\` clause** — list every DB object (table, view, function) accessed inside the procedure
3. **No ABAP statements** — only SQLScript inside the method body
4. **Input parameters are scalar** — pass simple types or strings, not internal tables
5. **Output** — always an exported table parameter

## Table Functions (Read-Only)

For read-only logic that returns a tabular result, prefer \`BY DATABASE FUNCTION\` — it can be used directly in OpenSQL:

\`\`\`abap
METHOD get_open_orders
  BY DATABASE FUNCTION FOR HDB
  LANGUAGE SQLSCRIPT
  OPTIONS READ-ONLY
  USING vbak.

  RETURN SELECT vbeln, erdat, netwr
           FROM vbak
          WHERE cmgst <> 'C';
ENDMETHOD.
\`\`\`

Then in ABAP:

\`\`\`abap
SELECT * FROM zcl_sales_analytics=>get_open_orders( )
  INTO TABLE @DATA(lt_open).
\`\`\`

## Debugging & Testing

- Use **HANA Studio** or **SAP HANA Database Explorer** to test the generated procedure directly
- In ABAP Unit, wrap AMDP calls behind an interface and mock them — you cannot unit-test AMDP without a live HANA connection
- Check \`ST05\` (SQL Trace) to verify the procedure is called as a single DB round-trip`,
    published: true,
  },
  {
    slug: "abap-clean-code-best-practices",
    title: "Clean ABAP: Writing Readable, Maintainable Code",
    excerpt:
      "Practical rules from the SAP Clean ABAP styleguide — naming conventions, method length, and how to avoid the most common legacy anti-patterns.",
    category: "abap",
    tags: ["abap", "clean-code", "best-practices", "refactoring"],
    contentMdx: `# Clean ABAP: Writing Readable, Maintainable Code

SAP maintains an open-source [Clean ABAP styleguide](https://github.com/SAP/styleguides/blob/main/clean-abap/CleanABAP.md) that distils decades of ABAP development experience. Here are the rules that have the biggest practical impact.

## Naming Conventions

Avoid the old Hungarian prefix soup. Clean ABAP recommends intention-revealing names:

| ❌ Old style     | ✅ Clean style       |
|-----------------|---------------------|
| \`lv_flag\`      | \`is_valid\`          |
| \`lt_itab\`      | \`orders\`            |
| \`lo_ref\`       | \`invoice_service\`   |
| \`ls_struc\`     | \`customer\`          |

For local variables inside a method the type is already obvious from context — you do not need the prefix.

## Methods Should Do One Thing

A method that is longer than 20–30 lines is probably doing too much. Extract sub-steps:

\`\`\`abap
" ❌ One monolithic method
METHOD process_order.
  " 150 lines of validation, calculation, DB writes, email sending…
ENDMETHOD.

" ✅ Orchestrator + focused helpers
METHOD process_order.
  validate_order( order ).
  prices = calculate_prices( order ).
  save_to_database( order = order prices = prices ).
  notify_customer( order ).
ENDMETHOD.
\`\`\`

## Prefer Returning Over Exporting

Methods with \`RETURNING\` are easier to compose and chain:

\`\`\`abap
" ✅ Composable
DATA(total) = calculate_tax( calculate_subtotal( items ) ).

" ❌ Verbose
calculate_subtotal( EXPORTING it_items = items IMPORTING ev_subtotal = subtotal ).
calculate_tax( EXPORTING iv_subtotal = subtotal IMPORTING ev_tax = tax ).
total = subtotal + tax.
\`\`\`

## Avoid Boolean Parameters

A boolean parameter is a hidden branch — it means the method does two things.

\`\`\`abap
" ❌ What does TRUE mean here?
process( iv_final = abap_true ).

" ✅ Two explicit methods
finalize( ).
" or
process_draft( ).
\`\`\`

## Early Returns Over Nested IFs

Deep nesting makes code hard to follow. Return early on error conditions:

\`\`\`abap
" ❌ Arrow-head code
METHOD get_price.
  IF order IS NOT INITIAL.
    IF order-valid = abap_true.
      IF order-items IS NOT INITIAL.
        " … actual logic buried here
      ENDIF.
    ENDIF.
  ENDIF.
ENDMETHOD.

" ✅ Guard clauses
METHOD get_price.
  CHECK order IS NOT INITIAL.
  CHECK order-valid = abap_true.
  CHECK order-items IS NOT INITIAL.
  " … actual logic at the top level
ENDMETHOD.
\`\`\`

## No Magic Numbers or Strings

\`\`\`abap
" ❌
IF sy-subrc = 4.

" ✅
CONSTANTS: gc_not_found TYPE sy-subrc VALUE 4.
IF sy-subrc = gc_not_found.
\`\`\`

Or use class constants organised by domain:

\`\`\`abap
CLASS zcl_order_status DEFINITION.
  PUBLIC SECTION.
    CONSTANTS:
      open      TYPE char1 VALUE 'A',
      confirmed TYPE char1 VALUE 'B',
      delivered TYPE char1 VALUE 'C'.
ENDCLASS.
\`\`\`

## Summary

Clean code is not about following rules blindly — it is about making the next developer (often future-you) able to understand and modify the code safely. Start with naming and method length; those two improvements alone will have the biggest impact on readability.`,
    published: true,
  },
  {
    slug: "abap-unit-testing-basics",
    title: "Getting Started with ABAP Unit Testing",
    excerpt:
      "How to write your first ABAP Unit tests using test classes, test doubles, and the ABAP Test Cockpit — without needing a separate testing environment.",
    category: "abap",
    tags: ["abap", "unit-testing", "quality", "atc"],
    contentMdx: `# Getting Started with ABAP Unit Testing

ABAP Unit is the built-in testing framework for ABAP — no external tools needed. Tests run directly in the ABAP application server and are integrated into SE80, ADT (Eclipse), and the ABAP Test Cockpit (ATC).

## Your First Test Class

Tests are local classes marked with \`FOR TESTING\`. They live in the same program or class include as the production code (but are never transported to Production separately — they run in QA/Dev only).

\`\`\`abap
CLASS ltc_invoice_calculator DEFINITION FOR TESTING
  RISK LEVEL HARMLESS
  DURATION SHORT.

  PRIVATE SECTION.
    METHODS test_total_with_tax FOR TESTING.
    METHODS test_empty_items    FOR TESTING.
ENDCLASS.

CLASS ltc_invoice_calculator IMPLEMENTATION.

  METHOD test_total_with_tax.
    DATA(calc) = NEW zcl_invoice_calculator( ).
    calc->add_item( 100 ).
    calc->add_item( 50 ).

    DATA(total) = calc->get_total_with_tax( iv_rate = '19' ).

    cl_abap_unit_assert=>assert_equals(
      act = total
      exp = CONV netwr( '178.50' )
      msg = 'Tax calculation is wrong'
    ).
  ENDMETHOD.

  METHOD test_empty_items.
    DATA(calc) = NEW zcl_invoice_calculator( ).

    cl_abap_unit_assert=>assert_equals(
      act = calc->get_total_with_tax( iv_rate = '19' )
      exp = CONV netwr( 0 )
    ).
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Key Assertions

| Method | Checks |
|--------|--------|
| \`assert_equals\` | act = exp |
| \`assert_not_initial\` | value IS NOT INITIAL |
| \`assert_true\` | condition is true |
| \`assert_false\` | condition is false |
| \`assert_differs\` | act ≠ exp |
| \`fail\` | unconditionally fail (for unreachable branches) |

## Isolating Dependencies

Real tests do not hit the database. Use interfaces to inject test doubles:

\`\`\`abap
" Production interface
INTERFACE lif_order_repo.
  METHODS load
    IMPORTING iv_id        TYPE vbeln
    RETURNING VALUE(ro_order) TYPE REF TO zcl_order.
ENDINTERFACE.

" Test double
CLASS ltc_fake_repo DEFINITION FOR TESTING.
  PUBLIC SECTION.
    INTERFACES lif_order_repo.
    DATA mo_canned TYPE REF TO zcl_order.
ENDCLASS.
CLASS ltc_fake_repo IMPLEMENTATION.
  METHOD lif_order_repo~load.
    ro_order = mo_canned.
  ENDMETHOD.
ENDCLASS.
\`\`\`

Then inject the fake in the test:

\`\`\`abap
DATA(fake) = NEW ltc_fake_repo( ).
fake->mo_canned = NEW zcl_order( '0000012345' ).

DATA(service) = NEW zcl_order_service( io_repo = fake ).
DATA(result)  = service->process( '0000012345' ).

cl_abap_unit_assert=>assert_equals( act = result-status exp = 'C' ).
\`\`\`

## Running Tests

- **ADT (Eclipse)**: Right-click class → Run As → ABAP Unit Test
- **SE80**: Menu → Development → Run ABAP Unit Tests
- **ATC**: Include unit tests as part of the static code check transport gate

## Risk Levels

| \`RISK LEVEL\` | Meaning |
|--------------|---------|
| \`HARMLESS\`  | No DB changes, safe in Prod (read-only) |
| \`DANGEROUS\` | DB changes — only runs in systems that allow it |
| \`CRITICAL\`  | May cause irreversible changes |

Always use \`HARMLESS\` + dependency injection for fast, reliable tests.`,
    published: true,
  },
  {
    slug: "rap-restful-application-programming",
    title: "Introduction to ABAP RESTful Application Programming Model (RAP)",
    excerpt:
      "RAP is the modern way to build Fiori apps on SAP BTP and S/4HANA. This post covers the core concepts: Business Objects, behavior definitions, and service projections.",
    category: "fiori",
    tags: ["rap", "fiori", "s4hana", "odata", "cds"],
    contentMdx: `# Introduction to ABAP RESTful Application Programming Model (RAP)

RAP (RESTful Application Programming Model) is the strategic framework for building SAP Fiori applications on S/4HANA and SAP BTP ABAP Environment. It replaces BOPF and the old Gateway framework with a consistent, annotation-driven approach.

## Core Concepts

### CDS Views as the Foundation

RAP starts with Core Data Services (CDS) views that define the data model:

\`\`\`sql
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'Travel Data'
define root view entity ZI_Travel
  as select from /dmo/travel as Travel
  association [0..*] to ZI_Booking as _Booking
    on $projection.TravelID = _Booking.TravelID
{
  key Travel.travel_id     as TravelID,
      Travel.agency_id     as AgencyID,
      Travel.customer_id   as CustomerID,
      Travel.begin_date    as BeginDate,
      Travel.end_date      as EndDate,
      Travel.total_price   as TotalPrice,
      Travel.status        as OverallStatus,
      _Booking
}
\`\`\`

### Behavior Definition (BDEF)

The BDEF declares what operations are allowed on the Business Object:

\`\`\`abap
managed implementation in class zbp_i_travel unique;
strict ( 2 );

define behavior for ZI_Travel alias Travel
persistent table /dmo/travel
lock master
authorization master ( instance )
etag master LocalLastChangedAt
{
  create;
  update;
  delete;

  field ( readonly ) TravelID;

  action acceptTravel result [1] $self;
  action rejectTravel result [1] $self;

  validation validateDates on save { field BeginDate, EndDate; }
  validation validateStatus on save { field OverallStatus; }

  association _Booking { create; }

  mapping for /dmo/travel
  {
    TravelID   = travel_id;
    AgencyID   = agency_id;
    TotalPrice = total_price;
    Status     = status;
  }
}
\`\`\`

### Behavior Implementation Class

\`\`\`abap
CLASS zbp_i_travel DEFINITION PUBLIC ABSTRACT FINAL
  FOR BEHAVIOR OF ZI_Travel.
ENDCLASS.

CLASS zbp_i_travel IMPLEMENTATION.
ENDCLASS.

CLASS lhc_travel DEFINITION INHERITING FROM cl_abap_behavior_handler.
  PRIVATE SECTION.
    METHODS accept_travel FOR MODIFY
      IMPORTING keys FOR ACTION Travel~acceptTravel RESULT result.

    METHODS validate_dates FOR VALIDATE ON SAVE
      IMPORTING keys FOR Travel~validateDates.
ENDCLASS.

CLASS lhc_travel IMPLEMENTATION.
  METHOD accept_travel.
    MODIFY ENTITIES OF ZI_Travel IN LOCAL MODE
      ENTITY Travel
        UPDATE FIELDS ( OverallStatus )
        WITH VALUE #( FOR key IN keys
                        ( %tky          = key-%tky
                          OverallStatus = 'A' ) ).
    READ ENTITIES OF ZI_Travel IN LOCAL MODE
      ENTITY Travel ALL FIELDS WITH CORRESPONDING #( keys )
      RESULT DATA(travels).
    result = VALUE #( FOR travel IN travels
                        ( %tky   = travel-%tky
                          %param = travel ) ).
  ENDMETHOD.

  METHOD validate_dates.
    READ ENTITIES OF ZI_Travel IN LOCAL MODE
      ENTITY Travel FIELDS ( BeginDate EndDate ) WITH CORRESPONDING #( keys )
      RESULT DATA(travels).
    LOOP AT travels INTO DATA(travel).
      IF travel-EndDate < travel-BeginDate.
        APPEND VALUE #(
          %tky        = travel-%tky
          %state_area = 'VALIDATE_DATES'
        ) TO failed-travel.
        APPEND VALUE #(
          %tky     = travel-%tky
          %element-EndDate = if_abap_behv=>mk-on
          %msg     = NEW zcx_rap_message( 'End date must be after begin date' )
        ) TO reported-travel.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Service Definition & Binding

Expose the Business Object as OData:

\`\`\`abap
@EndUserText.label: 'Travel Service'
define service ZUI_TRAVEL_O4 {
  expose ZC_Travel as Travel;
  expose ZC_Booking as Booking;
}
\`\`\`

Create a Service Binding of type **OData V4 - UI** and activate it — SAP Fiori Elements generates the complete UI from CDS annotations without custom JavaScript.

## Managed vs. Unmanaged

| | Managed | Unmanaged |
|-|---------|-----------|
| DB persistence | Framework handles CRUD | You write it in \`save_modified\` |
| Best for | Straightforward transactional apps | Legacy tables, complex save logic |
| Boilerplate | Minimal | More code required |

Start with **managed** — only switch to unmanaged when you have a specific reason (e.g. triggering a BAPI during save).`,
    published: true,
  },
  {
    slug: "mm-procurement-process-explained",
    title: "SAP MM Procurement Process: From Purchase Requisition to Invoice",
    excerpt:
      "A step-by-step walkthrough of the SAP MM procurement cycle — PR, RFQ, PO, GR, and IR — with the key transaction codes and tables at each step.",
    category: "mm",
    tags: ["mm", "procurement", "purchase-order", "functional"],
    contentMdx: `# SAP MM Procurement Process: From Purchase Requisition to Invoice

The SAP MM procurement cycle — often called **Procure-to-Pay (P2P)** — covers the full journey from recognising a need for materials to paying the vendor. Here is a practical guide to each step.

## Step 1: Purchase Requisition (PR)

A PR is an internal document requesting procurement of goods or services.

- **Transaction**: ME51N (create), ME52N (change), ME53N (display)
- **Key table**: EBAN
- **Created by**: MRP run, manual request, or automatically from a sales order

\`\`\`
PR number → EBAN-BANFN
Item number → EBAN-BNFPO
Requested quantity → EBAN-MENGE
Material → EBAN-MATNR
Plant → EBAN-WERKS
\`\`\`

## Step 2: Request for Quotation (RFQ)

If no source of supply exists, you request quotations from potential vendors.

- **Transaction**: ME41 (create RFQ), ME47 (maintain quotation), ME49 (price comparison)
- **Key tables**: EKKO (header), EKPO (item)
- **Document type**: AN (Anfrage in German)

## Step 3: Purchase Order (PO)

The PO is the legal commitment to the vendor.

- **Transaction**: ME21N (create), ME22N (change), ME23N (display)
- **Key tables**: EKKO (header), EKPO (item), EKPA (partner), EKET (schedule lines)

\`\`\`
PO number → EKKO-EBELN
Company code → EKKO-BUKRS
Vendor → EKKO-LIFNR
Item → EKPO-EBELP
Material → EKPO-MATNR
Net price → EKPO-NETPR
\`\`\`

The PO can be created from the PR (reference) or independently. It is the central document that controls GR quantity tolerances, pricing conditions, and payment terms.

## Step 4: Goods Receipt (GR)

When the physical goods arrive, you post a Goods Receipt against the PO.

- **Transaction**: MIGO (movement type 101)
- **Key tables**: MKPF (header), MSEG (item), EKBE (PO history)

Posting a GR:
1. Reduces open PO quantity
2. Creates a material document (MKPF/MSEG)
3. Creates an accounting document (FI: debit inventory, credit GR/IR clearing account)

## Step 5: Invoice Receipt (IR)

When the vendor invoice arrives, you verify it against the PO and GR.

- **Transaction**: MIRO (logistics invoice verification)
- **Key tables**: RBKP (header), RSEG (item)
- **3-way match**: PO quantity × price must match GR quantity and vendor invoice

If the invoice price deviates beyond the tolerance, the system blocks payment automatically.

## Step 6: Payment

Handled by Finance (FI-AP):
- **Transaction**: F110 (automatic payment run)
- Clears the vendor open item created during invoice posting
- Debit vendor, credit bank

## Key Tables Summary

| Step | Tables |
|------|--------|
| PR | EBAN |
| RFQ / PO | EKKO, EKPO, EKET, EKPA |
| GR | MKPF, MSEG, EKBE |
| IR | RBKP, RSEG |
| Payment | BKPF, BSEG, BSAK |

## Common ABAP Queries

Fetch all open PO items not yet goods-received:

\`\`\`abap
SELECT ekpo~ebeln, ekpo~ebelp, ekpo~matnr, ekpo~menge,
       ekpo~wemng AS gr_qty
  FROM ekpo
  INNER JOIN ekko ON ekko~ebeln = ekpo~ebeln
  WHERE ekko~loekz = ' '        " Not deleted
    AND ekpo~loekz = ' '
    AND ekpo~wemng < ekpo~menge " GR qty < PO qty
  INTO TABLE @DATA(lt_open_pos).
\`\`\``,
    published: true,
  },
  {
    slug: "abap-exception-handling-modern",
    title: "Modern Exception Handling in ABAP",
    excerpt:
      "Class-based exceptions, exception hierarchies, and how to handle errors cleanly — moving beyond SUBRC checks and legacy EXCEPTIONS.",
    category: "abap",
    tags: ["abap", "exceptions", "error-handling", "clean-code"],
    contentMdx: `# Modern Exception Handling in ABAP

Legacy ABAP relied on \`sy-subrc\` checks and the \`EXCEPTIONS\` addition on CALL FUNCTION. Class-based exceptions are more expressive, type-safe, and work naturally with modern ABAP.

## Why Class-Based Exceptions?

- Compiler enforces that callers handle or re-raise them (for \`cx_static_check\`)
- Exceptions carry context (message, attributes) rather than just a return code
- You can build meaningful hierarchies

## Exception Class Hierarchy

\`\`\`
cx_root (abstract)
├── cx_static_check    → caller MUST handle
├── cx_dynamic_check   → caller should handle (checked at runtime)
└── cx_no_check        → system-level, no obligation to handle
\`\`\`

Use \`cx_static_check\` for business logic errors the caller can reasonably handle.
Use \`cx_no_check\` only for truly unexpected/fatal situations.

## Defining a Custom Exception

\`\`\`abap
CLASS zcx_order_not_found DEFINITION PUBLIC
  INHERITING FROM cx_static_check
  FINAL CREATE PUBLIC.

  PUBLIC SECTION.
    INTERFACES if_t100_dyn_msg.

    ALIASES:
      msgid FOR if_t100_dyn_msg~msgid,
      msgno FOR if_t100_dyn_msg~msgno,
      attr1 FOR if_t100_dyn_msg~attr1.

    DATA mv_order_id TYPE vbeln READ-ONLY.

    METHODS constructor
      IMPORTING iv_order_id TYPE vbeln
                previous    TYPE REF TO cx_root OPTIONAL.
ENDCLASS.

CLASS zcx_order_not_found IMPLEMENTATION.
  METHOD constructor.
    super->constructor( previous = previous ).
    mv_order_id = iv_order_id.
    msgid = 'ZSD_MESSAGES'.
    msgno = '001'.
    attr1 = iv_order_id.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Raising an Exception

\`\`\`abap
METHOD load_order.
  SELECT SINGLE * FROM vbak
    WHERE vbeln = @iv_order_id
    INTO @DATA(ls_order).

  IF sy-subrc <> 0.
    RAISE EXCEPTION TYPE zcx_order_not_found
      EXPORTING iv_order_id = iv_order_id.
  ENDIF.

  rv_order = map_to_entity( ls_order ).
ENDMETHOD.
\`\`\`

## Handling Exceptions

\`\`\`abap
TRY.
  DATA(order) = order_service->load_order( iv_order_id = lv_id ).
  process( order ).

CATCH zcx_order_not_found INTO DATA(cx_not_found).
  " Business error — inform user
  MESSAGE cx_not_found TYPE 'E'.

CATCH cx_root INTO DATA(cx_unexpected).
  " Unexpected — log and re-raise
  logger->error( cx_unexpected->get_text( ) ).
  RAISE EXCEPTION cx_unexpected.
ENDTRY.
\`\`\`

## Chaining Exceptions (Previous)

Preserve the original cause when wrapping exceptions:

\`\`\`abap
TRY.
  db_layer->execute( lv_sql ).
CATCH zcx_db_error INTO DATA(cx_db).
  RAISE EXCEPTION TYPE zcx_service_error
    EXPORTING previous = cx_db.       " ← original cause preserved
ENDTRY.
\`\`\`

Call \`cx->get_previous( )\` in error logging to walk the full exception chain.

## Moving Away from sy-subrc

\`\`\`abap
" ❌ Legacy
CALL FUNCTION 'BAPI_SALESORDER_GETLIST'
  EXPORTING customer = lv_kunnr
  TABLES return = lt_return.
IF lt_return IS NOT INITIAL AND lt_return[ 1 ]-type = 'E'.
  " … error handling
ENDIF.

" ✅ Wrap BAPIs in a thin class that raises exceptions
order_service->get_list( iv_customer = lv_kunnr ).
\`\`\`

Wrapping BAPIs in exception-raising wrappers is a standard refactoring step when moving a legacy codebase to Clean ABAP.`,
    published: true,
  },
];

let seeded = 0;
let skipped = 0;

for (const post of POSTS) {
  const exists = db
    .select({ id: schema.blogPosts.id })
    .from(schema.blogPosts)
    .where(eq(schema.blogPosts.slug, post.slug))
    .get();

  if (exists) {
    console.log(`  skip  ${post.slug}`);
    skipped++;
    continue;
  }

  db.insert(schema.blogPosts)
    .values({
      id: randomUUID(),
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      category: post.category,
      tags: post.tags,
      contentMdx: post.contentMdx,
      authorId: admin.id,
      published: post.published ? 1 : 0,
    })
    .run();

  console.log(`  seeded ${post.slug}`);
  seeded++;
}

console.log(`\nDone — ${seeded} seeded, ${skipped} skipped.`);
sqlite.close();
