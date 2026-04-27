/**
 * Seeds a demo course that fully populates all 5 chapter sections:
 * Process · Explanation · Implementation · Testing · Hints
 *
 * Run: bun run scripts/seed-demo-chapter-course.ts
 */

import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

const sqlite = new Database("./data/academy.db");
const db = drizzle(sqlite, { schema });

const admin = db
  .select()
  .from(schema.users)
  .where(eq(schema.users.role, "admin"))
  .get();

if (!admin) {
  console.error("No admin found — run `bun db:seed` first.");
  process.exit(1);
}

const existing = db
  .select()
  .from(schema.courses)
  .where(eq(schema.courses.slug, "abap-data-fundamentals"))
  .get();

if (existing) {
  console.log("Demo course already exists — skipping.");
  sqlite.close();
  process.exit(0);
}

// ── Course ────────────────────────────────────────────────────────────────────

const courseId = randomUUID();

db.insert(schema.courses)
  .values({
    id: courseId,
    slug: "abap-data-fundamentals",
    title: "ABAP Data Fundamentals",
    description:
      "A hands-on introduction to the core data concepts every ABAP developer uses daily. " +
      "Through real SAP business scenarios you will master variables, internal tables, and Open SQL — " +
      "the three pillars of practical ABAP development.",
    excerpt:
      "Variables, internal tables, and Open SQL — through real SAP business scenarios.",
    level: "beginner",
    moduleId: "abap-basics",
    authorId: admin.id,
    published: true,
  })
  .run();

// ── Chapters ──────────────────────────────────────────────────────────────────

const chapters = [
  // ── Chapter 1: Variables & Data Types ─────────────────────────────────────
  {
    slug: "variables-and-data-types",
    title: "Variables & Data Types",
    order: 0,
    type: "interactive" as const,

    processMdx: `## Real-World Scenario

You are a developer at a logistics company. A colleague asks you to write a small utility that prints a **shipping label** for a parcel:

- The sender's name and address
- The parcel weight in kilograms (e.g. 2.35 kg)
- The expected delivery date

In SAP this would typically be a small ABAP report triggered from a batch job or a Dynpro screen. Before you can format and print anything, you need to **store the data** in the right variables.

### What the business cares about

| Field | SAP relevance |
|---|---|
| Sender name | Stored in business partner tables (BUT000) |
| Weight | Material master field MARA-NTGEW (net weight) |
| Delivery date | Sales order requested delivery date VBAK-VDATU |

You will not query these tables in this chapter — that comes later. For now you will practice **declaring and using the right data types** to hold this information correctly.`,

    explanationMdx: `## Variables & Data Types

ABAP is **strongly typed** — every variable must be declared with an explicit type before you can use it.

### Elementary types

| Type | Keyword | Size | Typical use |
|---|---|---|---|
| Integer | \`i\` | 4 bytes | Counters, quantities |
| String | \`string\` | Dynamic | Text of any length |
| Fixed char | \`c\` | 1–65 535 chars | Short codes (e.g. \`'X'\`) |
| Packed decimal | \`p\` | Configurable | Amounts, weights |
| Date | \`d\` | 8 chars (YYYYMMDD) | All date fields |
| Time | \`t\` | 6 chars (HHMMSS) | Timestamps |
| Boolean | \`abap_bool\` | 1 char | Flags (\`abap_true\` / \`abap_false\`) |

### Classic declaration

\`\`\`abap
DATA lv_name      TYPE string.
DATA lv_weight    TYPE p DECIMALS 2.
DATA lv_ship_date TYPE d.
DATA lv_priority  TYPE c LENGTH 1.
\`\`\`

### Inline declaration (ABAP 7.40+)

Use \`DATA(...)\` to declare and assign in one step. The compiler infers the type from the right-hand side:

\`\`\`abap
DATA(lv_name)   = 'John Doe'.
DATA(lv_weight) = CONV p( '2.35' ).
DATA(lv_today)  = sy-datum.          " sy-datum is always type d
\`\`\`

### String templates

The pipe syntax \`|...|\` lets you embed variables directly into text:

\`\`\`abap
DATA(lv_first) = 'Anna'.
DATA(lv_last)  = 'Schmidt'.
DATA(lv_label) = |Sender: { lv_first } { lv_last }|.
" Result: 'Sender: Anna Schmidt'
\`\`\`

### Constants

Values that never change should be declared with \`CONSTANTS\`:

\`\`\`abap
CONSTANTS c_max_weight TYPE p DECIMALS 2 VALUE '30.00'.
CONSTANTS c_priority   TYPE c LENGTH 1  VALUE 'A'.
\`\`\``,

    implementationMdx: `## Your Turn

Write an ABAP report that:

1. Declares variables for **sender name**, **parcel weight**, and **ship date**
2. Assigns realistic values to each
3. Outputs a formatted shipping label using a string template

### Starter code

\`\`\`abap
REPORT z_shipping_label.

" 1. Declare your variables here
DATA lv_sender   TYPE string.
DATA lv_weight   TYPE p DECIMALS 2.
DATA lv_ship_date TYPE d.

" 2. Assign values
lv_sender    = 'Anna Schmidt'.
lv_weight    = '2.35'.
lv_ship_date = sy-datum + 3.  " 3 days from today

" 3. Print the label
WRITE: / '=== SHIPPING LABEL ==='.
WRITE: / 'From :', lv_sender.
WRITE: / 'Weight:', lv_weight, 'kg'.
WRITE: / 'Ships :', lv_ship_date.
\`\`\`

### Challenge extensions

- Add a **recipient name** and print it on the label
- Use a **string template** instead of \`WRITE\` concatenation
- Add a \`CONSTANTS\` declaration for the maximum allowed weight and print a warning if exceeded`,

    testingMdx: `## How to Test

### In the SAP system (SE38)

1. Open transaction **SE38**
2. Enter program name \`Z_SHIPPING_LABEL\` and click **Create**
3. Enter a title, save as local object
4. Paste your code and press **F8** to run

**Expected output:**

\`\`\`
=== SHIPPING LABEL ===
From : Anna Schmidt
Weight:       2.35 kg
Ships : 20260428
\`\`\`

### Verify type correctness

- Assign \`lv_weight = 'abc'\` — ABAP should throw a conversion error at runtime, proving the type guard works
- Assign \`lv_ship_date = '20240101'\` and confirm \`WRITE lv_ship_date\` formats it as a date in your locale

### In the browser playground

Use the playground above to run your ABAP snippet. The transpiler will execute it and show the output below the editor. Check that:

- [ ] All three fields print with correct values
- [ ] The weight shows 2 decimal places
- [ ] The date is 3 days in the future`,

    hintsMdx: `## Hints

### Hint 1 — Weight type

Use \`TYPE p DECIMALS 2\` (packed decimal) for money and weights. Plain \`TYPE f\` (float) can produce rounding surprises.

\`\`\`abap
" Good
DATA lv_weight TYPE p DECIMALS 2.
lv_weight = '2.35'.

" Risky for financial data
DATA lv_weight TYPE f.
\`\`\`

### Hint 2 — Date arithmetic

\`sy-datum\` is type \`d\`. You can add an integer directly:

\`\`\`abap
DATA(lv_future) = sy-datum + 7.   " 7 days from today
\`\`\`

### Hint 3 — String templates vs WRITE

\`WRITE\` is old-school and outputs to the ABAP list. In modern code you often build the string first, then output it or pass it to another method:

\`\`\`abap
DATA(lv_line) = |From: { lv_sender }, Weight: { lv_weight } kg|.
WRITE lv_line.
\`\`\`

### Hint 4 — Naming convention

The standard SAP naming convention for local variables:
- \`lv_\` — local variable (scalar)
- \`ls_\` — local structure
- \`lt_\` — local table
- \`lc_\` — local constant
- \`lo_\` — local object reference`,
  },

  // ── Chapter 2: Internal Tables ─────────────────────────────────────────────
  {
    slug: "internal-tables",
    title: "Internal Tables",
    order: 1,
    type: "interactive" as const,

    processMdx: `## Real-World Scenario

You work in the **Logistics Execution** team at a manufacturing company. At the end of each shift, the warehouse team needs a **stock overview report** listing all materials stored in a specific plant, their current quantities, and storage location.

In SAP this data lives in table **MARD** (Plant Data for Material). Your job:

1. Collect all relevant rows from the database into memory
2. Sort them by quantity descending
3. Loop over them and output a formatted report

This is the most common ABAP pattern you will write: **SELECT → sort → loop → output**.

Internal tables are the in-memory data structure that makes step 1 and 2 possible without hitting the database repeatedly.

### Why not just loop the database?

\`\`\`abap
" Anti-pattern: SELECT...ENDSELECT performs one DB roundtrip per row
SELECT * FROM mard INTO ls_mard WHERE werks = '1000'.
  WRITE ls_mard-matnr.
ENDSELECT.
\`\`\`

This is slow and flagged by the **ABAP Test Cockpit (ATC)**. The correct pattern selects all rows at once into an internal table, then loops the table in memory.`,

    explanationMdx: `## Internal Tables

An internal table is an **in-memory table** — think of it as an array of structured rows. It has no limit except available memory, and ABAP provides powerful built-in operations to sort, filter, read, and modify rows.

### Anatomy

\`\`\`abap
" 1. Define a row structure
TYPES: BEGIN OF ty_stock,
         matnr TYPE matnr,   " Material number
         werks TYPE werks_d, " Plant
         lgort TYPE lgort_d, " Storage location
         labst TYPE labst,   " Unrestricted stock
       END OF ty_stock.

" 2. Define a table type (optional but good practice)
TYPES tt_stock TYPE TABLE OF ty_stock WITH EMPTY KEY.

" 3. Declare table and work-area variables
DATA lt_stock  TYPE tt_stock.
DATA ls_stock  TYPE ty_stock.
\`\`\`

### Filling a table

**Append one row at a time:**
\`\`\`abap
ls_stock = VALUE ty_stock( matnr = '000000000100001234' werks = '1000' labst = 50 ).
APPEND ls_stock TO lt_stock.
\`\`\`

**Fill multiple rows at once with VALUE:**
\`\`\`abap
lt_stock = VALUE tt_stock(
  ( matnr = '000000000100001234' werks = '1000' lgort = '0001' labst = 50 )
  ( matnr = '000000000100005678' werks = '1000' lgort = '0002' labst = 120 )
).
\`\`\`

### Reading rows

\`\`\`abap
" By index
ls_stock = lt_stock[ 1 ].

" By key (table expression — modern)
ls_stock = lt_stock[ matnr = '000000000100001234' ].

" With default if not found
DATA(ls_safe) = VALUE ty_stock( lt_stock[ matnr = 'UNKNOWN' ] DEFAULT VALUE #( ) ).
\`\`\`

### Loop patterns

\`\`\`abap
" Read-only — copies each row into work area
LOOP AT lt_stock INTO ls_stock.
  WRITE: / ls_stock-matnr, ls_stock-labst.
ENDLOOP.

" In-place modification — FIELD-SYMBOL gives a reference (no copy)
LOOP AT lt_stock ASSIGNING FIELD-SYMBOL(<ls>).
  <ls>-labst = <ls>-labst * '1.10'.   " +10% (modifies the table directly)
ENDLOOP.
\`\`\`

### Sort

\`\`\`abap
SORT lt_stock BY labst DESCENDING.
SORT lt_stock BY werks ASCENDING lgort ASCENDING.
\`\`\`

### Delete rows

\`\`\`abap
DELETE lt_stock WHERE labst = 0.
\`\`\``,

    implementationMdx: `## Your Turn

Build the **stock overview report** from the process scenario.

Because we do not have a real SAP system in the playground, you will fill the internal table manually with test data and then produce the report output.

### Task

1. Define a structure \`ty_stock\` with fields: \`matnr\`, \`lgort\`, \`labst\`
2. Fill \`lt_stock\` with at least 4 rows using the \`VALUE\` constructor
3. Sort by \`labst DESCENDING\`
4. Loop and print each row: material, location, quantity
5. **Bonus:** after the loop, print the total stock using \`REDUCE\`

### Starter code

\`\`\`abap
REPORT z_stock_overview.

TYPES: BEGIN OF ty_stock,
         matnr TYPE string,
         lgort TYPE string,
         labst TYPE i,
       END OF ty_stock.

TYPES tt_stock TYPE TABLE OF ty_stock WITH EMPTY KEY.

DATA lt_stock TYPE tt_stock.

lt_stock = VALUE tt_stock(
  ( matnr = 'PUMP-001' lgort = '0001' labst = 50  )
  ( matnr = 'VALVE-XL' lgort = '0002' labst = 120 )
  ( matnr = 'PIPE-10M' lgort = '0001' labst = 8   )
  ( matnr = 'GASKET-S' lgort = '0003' labst = 340 )
).

" TODO: Sort by labst descending

" TODO: Loop and WRITE each row

" TODO (bonus): Calculate and print total stock with REDUCE
\`\`\``,

    testingMdx: `## How to Test

### Expected output (after sorting)

\`\`\`
Material     Loc   Qty
-----------------------------
GASKET-S     0003  340
VALVE-XL     0002  120
PUMP-001     0001   50
PIPE-10M     0001    8
-----------------------------
Total stock:        518
\`\`\`

### Checklist

- [ ] Table is sorted with highest quantity first
- [ ] All 4 rows are printed (none skipped)
- [ ] Total is the correct sum (340 + 120 + 50 + 8 = 518)
- [ ] Replace \`DELETE lt_stock WHERE labst < 10.\` before the loop — \`PIPE-10M\` should disappear and total should be 510

### Edge cases to try

| Scenario | Expected behaviour |
|---|---|
| Empty table | Loop body never executes; total = 0 |
| Duplicate material numbers | Both rows appear independently |
| Read \`lt_stock[ matnr = 'MISSING' ].\` | Runtime exception (CX_SY_ITAB_LINE_NOT_FOUND) |
| Use \`DEFAULT VALUE #( )\` guard | Returns empty struct instead of exception |`,

    hintsMdx: `## Hints

### Hint 1 — Sorting

\`\`\`abap
SORT lt_stock BY labst DESCENDING.
\`\`\`

### Hint 2 — Loop with WRITE formatting

\`\`\`abap
LOOP AT lt_stock INTO DATA(ls).
  WRITE: / ls-matnr, 15 ls-lgort, 25 ls-labst.
ENDLOOP.
\`\`\`

The number before a field in \`WRITE\` sets the column position.

### Hint 3 — REDUCE for total

\`\`\`abap
DATA(lv_total) = REDUCE i(
  INIT sum = 0
  FOR row IN lt_stock
  NEXT sum = sum + row-labst
).
WRITE: / 'Total:', lv_total.
\`\`\`

### Hint 4 — Field-symbol vs INTO

Use \`ASSIGNING FIELD-SYMBOL\` when you want to **modify** rows in place:

\`\`\`abap
LOOP AT lt_stock ASSIGNING FIELD-SYMBOL(<ls>).
  IF <ls>-labst < 0.
    <ls>-labst = 0.   " Clamp negative values — no APPEND needed
  ENDIF.
ENDLOOP.
\`\`\``,
  },

  // ── Chapter 3: Open SQL ────────────────────────────────────────────────────
  {
    slug: "open-sql",
    title: "Open SQL — Reading Data",
    order: 2,
    type: "interactive" as const,

    processMdx: `## Real-World Scenario

The controlling team contacts you. They need a **daily report** listing all **open customer invoices** (accounting documents that are not yet cleared) for company code **1000**.

In SAP, accounting documents are stored in:

| Table | Content |
|---|---|
| **BKPF** | Accounting document header (company code, posting date, document type) |
| **BSEG** | Accounting document line items (customer, amount, due date) |
| **KNA1** | Customer master (name, country) |

The report must show:
- Customer number + name
- Document number and posting date
- Open amount
- Due date

This is a **classic ABAP reporting task** — every SAP developer writes dozens of these. Understanding \`SELECT\`, \`JOIN\`, and \`WHERE\` is non-negotiable.`,

    explanationMdx: `## Open SQL

ABAP's \`SELECT\` statement is a superset of standard SQL that runs on the SAP database (Oracle, MSSQL, or HANA). The runtime translates it to the underlying dialect automatically.

### SELECT SINGLE — one row

\`\`\`abap
SELECT SINGLE bukrs, butxt
  FROM t001
  INTO @DATA(ls_company)
  WHERE bukrs = '1000'.

IF sy-subrc = 0.
  WRITE ls_company-butxt.
ELSE.
  WRITE 'Company not found'.
ENDIF.
\`\`\`

\`sy-subrc\` is \`0\` when at least one row was found.

### SELECT INTO TABLE — multiple rows

\`\`\`abap
SELECT matnr, maktx
  FROM makt
  INTO TABLE @DATA(lt_texts)
  WHERE spras = @sy-langu.
\`\`\`

### Host variables — prefix with @

Any ABAP variable used inside a \`SELECT\` must be prefixed with \`@\`:

\`\`\`abap
DATA lv_plant TYPE werks_d VALUE '1000'.

SELECT matnr, labst
  FROM mard
  INTO TABLE @DATA(lt_stock)
  WHERE werks = @lv_plant
    AND labst > 0.
\`\`\`

### INNER JOIN

\`\`\`abap
SELECT a~vbeln, a~posnr, b~maktx
  FROM vbap AS a
  INNER JOIN makt AS b
    ON  b~matnr = a~matnr
    AND b~spras = @sy-langu
  INTO TABLE @DATA(lt_items)
  WHERE a~vkorg = '1000'.
\`\`\`

### Aggregations

\`\`\`abap
SELECT werks, SUM( labst ) AS total
  FROM mard
  INTO TABLE @DATA(lt_summary)
  GROUP BY werks
  HAVING SUM( labst ) > 100
  ORDER BY total DESCENDING.
\`\`\`

### Performance rules

1. Always add a \`WHERE\` clause — full-table scans on large SAP tables are unacceptable in production
2. List only needed columns — avoid \`SELECT *\`
3. Use \`UP TO n ROWS\` for previews
4. Prefer \`SELECT ... INTO TABLE\` — never \`SELECT ... ENDSELECT\` for bulk reads`,

    implementationMdx: `## Your Turn

Write the **open invoices report** for the controlling team.

Since the playground does not have real SAP tables, simulate the query by building a dataset manually and then filtering it — the SELECT pattern is exactly the same in a real system.

### Task

1. Simulate a result set from a JOIN of BKPF + BSEG + KNA1 using an internal table
2. Filter to only **open items** (\`augbl\` is initial / empty = not cleared)
3. Sort by due date ascending (oldest first)
4. Output the report

### Starter code

\`\`\`abap
REPORT z_open_invoices.

TYPES: BEGIN OF ty_invoice,
         kunnr TYPE string,   " Customer number
         name1 TYPE string,   " Customer name
         belnr TYPE string,   " Document number
         budat TYPE d,        " Posting date
         faedt TYPE d,        " Due date
         dmbtr TYPE p DECIMALS 2, " Amount
         augbl TYPE string,   " Clearing document (empty = open)
       END OF ty_invoice.

DATA lt_invoices TYPE TABLE OF ty_invoice WITH EMPTY KEY.

" Simulated query result
lt_invoices = VALUE #(
  ( kunnr = '0001000001' name1 = 'Mueller GmbH'   belnr = '1900000001' budat = '20260101' faedt = '20260201' dmbtr = '12500.00' augbl = ''           )
  ( kunnr = '0001000002' name1 = 'Schmidt AG'     belnr = '1900000002' budat = '20260110' faedt = '20260210' dmbtr = '4800.00'  augbl = '2000099001'  )
  ( kunnr = '0001000001' name1 = 'Mueller GmbH'   belnr = '1900000003' budat = '20260115' faedt = '20260315' dmbtr = '31000.00' augbl = ''           )
  ( kunnr = '0001000003' name1 = 'Weber KG'       belnr = '1900000004' budat = '20260120' faedt = '20260220' dmbtr = '750.00'   augbl = ''           )
  ( kunnr = '0001000002' name1 = 'Schmidt AG'     belnr = '1900000005' budat = '20260125' faedt = '20260225' dmbtr = '9200.00'  augbl = ''           )
).

" TODO: Delete cleared items (augbl is not initial)

" TODO: Sort by faedt ascending

" TODO: Print header line

" TODO: Loop and print each open invoice

" TODO: Print total open amount using REDUCE
\`\`\``,

    testingMdx: `## How to Test

### Expected output

After deleting cleared items (Schmidt AG doc 1900000002 is already cleared):

\`\`\`
Customer          Doc         Posted      Due         Amount
-------------------------------------------------------------------
0001000001  Mueller GmbH  1900000001  01.01.2026  01.02.2026   12,500.00
0001000001  Mueller GmbH  1900000003  15.01.2026  15.03.2026   31,000.00
0001000003  Weber KG      1900000004  20.01.2026  20.02.2026      750.00
0001000002  Schmidt AG    1900000005  25.01.2026  25.02.2026    9,200.00
-------------------------------------------------------------------
Total open:                                                    53,450.00
\`\`\`

### Checklist

- [ ] Exactly 4 rows (cleared item 1900000002 excluded)
- [ ] Sorted by due date (Weber on 20.02 before Schmidt on 25.02)
- [ ] Total = 12500 + 31000 + 750 + 9200 = 53,450
- [ ] Add a 5th row with \`augbl = ''\` — it must appear in the output

### In a real SAP system

The equivalent SELECT would be:

\`\`\`abap
SELECT bkpf~belnr, bkpf~budat,
       bseg~kunnr, bseg~faedt, bseg~dmbtr,
       kna1~name1
  FROM bkpf
  INNER JOIN bseg ON bseg~belnr = bkpf~belnr
                 AND bseg~bukrs = bkpf~bukrs
  INNER JOIN kna1 ON kna1~kunnr = bseg~kunnr
  INTO TABLE @DATA(lt_invoices)
  WHERE bkpf~bukrs = '1000'
    AND bseg~augbl = ''
    AND bseg~kunnr <> ''.
\`\`\``,

    hintsMdx: `## Hints

### Hint 1 — Delete cleared items

\`\`\`abap
DELETE lt_invoices WHERE augbl IS NOT INITIAL.
\`\`\`

\`IS NOT INITIAL\` matches anything that is not the type's initial value (empty string for \`string\`).

### Hint 2 — Sort by due date

\`\`\`abap
SORT lt_invoices BY faedt ASCENDING.
\`\`\`

### Hint 3 — Print a header

\`\`\`abap
WRITE: / 'Customer', 20 'Document', 35 'Due Date', 50 'Amount'.
ULINE.  " Prints a horizontal line across the page
\`\`\`

### Hint 4 — REDUCE for total

\`\`\`abap
DATA(lv_total) = REDUCE p( DECIMALS 2
  INIT sum = CONV p( 0 )
  FOR row IN lt_invoices
  NEXT sum = sum + row-dmbtr
).
WRITE: / 'Total:', lv_total.
\`\`\`

### Hint 5 — Real SELECT performance rule

In a production system, always include the **primary key fields** in your WHERE clause. For \`BKPF\` the primary key is \`(MANDT, BUKRS, BELNR, GJAHR)\` — filtering by \`BUKRS = '1000'\` uses the leading part of the index.`,
  },

  // ── Chapter 4: String Processing ──────────────────────────────────────────
  {
    slug: "string-processing",
    title: "String Processing",
    order: 3,
    type: "interactive" as const,

    processMdx: `## Real-World Scenario

The HR department sends you a **CSV export** from an external payroll system. Each line looks like this:

\`\`\`
10001;Anna Schmidt;HR;5250.00;2024-03-01
10002;Bob Mueller;FI;4800.00;2024-01-15
\`\`\`

You must:
1. Parse each field (split by \`;\`)
2. Validate that the employee ID is numeric
3. Convert the ISO date (\`YYYY-MM-DD\`) to SAP date format (\`YYYYMMDD\`)
4. Load the data into an internal table for further processing

This is a **classic integration task** — external systems rarely produce data in the format SAP expects. String manipulation is the glue.`,

    explanationMdx: `## String Processing in ABAP

Modern ABAP has excellent string capabilities — mostly added in 7.40+.

### String templates \`|...|\`

\`\`\`abap
DATA(lv_name) = 'Anna'.
DATA(lv_dept) = 'HR'.
DATA(lv_line) = |Employee: { lv_name } — Department: { lv_dept }|.
\`\`\`

Formatting options inside \`{ }\`:

\`\`\`abap
DATA(lv_amount) = CONV p( '1234.56' ).
DATA(lv_text) = |Amount: { lv_amount NUMBER = USER }|.  " locale-aware
\`\`\`

### SPLIT

\`\`\`abap
DATA lt_parts TYPE TABLE OF string WITH EMPTY KEY.

SPLIT '10001;Anna Schmidt;HR' AT ';' INTO TABLE lt_parts.
" lt_parts[1] = '10001', [2] = 'Anna Schmidt', [3] = 'HR'
\`\`\`

### CONCATENATE

\`\`\`abap
DATA lv_full TYPE string.
CONCATENATE 'Hello' ' ' 'World' INTO lv_full.
" lv_full = 'Hello World'

" Modern equivalent:
DATA(lv_full2) = |Hello World|.
\`\`\`

### REPLACE / TRANSLATE

\`\`\`abap
DATA(lv_date_iso) = '2024-03-01'.

" Remove hyphens to get SAP format YYYYMMDD
REPLACE ALL OCCURRENCES OF '-' IN lv_date_iso WITH ''.
" lv_date_iso = '20240301'
\`\`\`

### CONDENSE

Removes leading/trailing spaces and collapses multiple internal spaces:

\`\`\`abap
DATA(lv_raw) = '  Anna   Schmidt  '.
CONDENSE lv_raw.          " 'Anna Schmidt'
CONDENSE lv_raw NO-GAPS.  " 'AnnaSchmidt'
\`\`\`

### String functions

\`\`\`abap
DATA(lv_len)   = strlen( 'Hello' ).      " 5
DATA(lv_upper) = to_upper( 'hello' ).   " 'HELLO'
DATA(lv_lower) = to_lower( 'HELLO' ).   " 'hello'
DATA(lv_sub)   = substring( val = 'Hello World' off = 6 len = 5 ). " 'World'
DATA(lv_pos)   = find( val = 'Hello World' sub = 'World' ).        " 6
\`\`\``,

    implementationMdx: `## Your Turn

Parse the CSV payload from the HR scenario into an internal table.

### Task

1. Define a structure \`ty_employee\` with fields: \`empid\` (i), \`name\` (string), \`dept\` (string), \`salary\` (p decimals 2), \`hire_date\` (d)
2. Split the CSV string into lines (split at \`\\n\`)
3. For each line, split by \`;\` and map to the structure
4. Convert the ISO date to SAP format
5. Append to the table
6. Print a summary

### Starter code

\`\`\`abap
REPORT z_parse_csv.

TYPES: BEGIN OF ty_employee,
         empid     TYPE i,
         name      TYPE string,
         dept      TYPE string,
         salary    TYPE p DECIMALS 2,
         hire_date TYPE d,
       END OF ty_employee.

DATA lt_employees TYPE TABLE OF ty_employee WITH EMPTY KEY.

DATA(lv_csv) =
  |10001;Anna Schmidt;HR;5250.00;2024-03-01\\n| &&
  |10002;Bob Mueller;FI;4800.00;2024-01-15\\n| &&
  |10003;Carol Weber;MM;5100.00;2023-11-20|.

DATA lt_lines  TYPE TABLE OF string WITH EMPTY KEY.
DATA lt_fields TYPE TABLE OF string WITH EMPTY KEY.

SPLIT lv_csv AT cl_abap_char_utilities=>newline INTO TABLE lt_lines.

LOOP AT lt_lines INTO DATA(lv_line).
  SPLIT lv_line AT ';' INTO TABLE lt_fields.

  DATA(ls_emp) = VALUE ty_employee(
    empid     = lt_fields[ 1 ]
    name      = lt_fields[ 2 ]
    dept      = lt_fields[ 3 ]
    salary    = lt_fields[ 4 ]
*   TODO: convert lt_fields[ 5 ] from YYYY-MM-DD to YYYYMMDD and assign to hire_date
  ).

  APPEND ls_emp TO lt_employees.
ENDLOOP.

" TODO: Print a formatted table of employees
\`\`\``,

    testingMdx: `## How to Test

### Expected output

\`\`\`
ID     Name           Dept  Salary      Hired
----------------------------------------------------
10001  Anna Schmidt   HR    5,250.00    20240301
10002  Bob Mueller    FI    4,800.00    20240115
10003  Carol Weber    MM    5,100.00    20231120
----------------------------------------------------
3 employees loaded.
\`\`\`

### Checklist

- [ ] 3 rows in \`lt_employees\` — check with \`DESCRIBE TABLE lt_employees LINES DATA(lv_count).\`
- [ ] Dates are in YYYYMMDD format (hyphens removed)
- [ ] Salary field has 2 decimal places
- [ ] Add a 4th CSV line and confirm it parses correctly

### Edge cases

| Scenario | Expected |
|---|---|
| Extra whitespace: \`10001 ; Anna \` | CONDENSE fields before mapping |
| Missing field in a line | \`lt_fields[ 5 ]\` raises exception — wrap in TRY...CATCH |
| Non-numeric employee ID | Type conversion error — validate with \`cl_abap_typedescr\` |`,

    hintsMdx: `## Hints

### Hint 1 — Convert ISO date to SAP date

\`\`\`abap
DATA(lv_iso) = lt_fields[ 5 ].
REPLACE ALL OCCURRENCES OF '-' IN lv_iso WITH ''.
ls_emp-hire_date = lv_iso.
\`\`\`

### Hint 2 — Newline character

Instead of \`\\n\` use the class constant:

\`\`\`abap
cl_abap_char_utilities=>newline
\`\`\`

Or use \`cl_abap_char_utilities=>cr_lf\` for Windows-style line endings.

### Hint 3 — Trim whitespace from fields

\`\`\`abap
LOOP AT lt_fields ASSIGNING FIELD-SYMBOL(<f>).
  CONDENSE <f>.
ENDLOOP.
\`\`\`

### Hint 4 — Print with column alignment

\`\`\`abap
WRITE: / ls_emp-empid, 8 ls_emp-name, 25 ls_emp-dept, 32 ls_emp-salary, 45 ls_emp-hire_date.
\`\`\`

### Hint 5 — Defensive field access

\`\`\`abap
TRY.
  DATA(lv_field5) = lt_fields[ 5 ].
CATCH cx_sy_itab_line_not_found.
  lv_field5 = ''.
ENDTRY.
\`\`\``,
  },
];

// ── Insert chapters ──────────────────────────────────────────────────────────

for (const chapter of chapters) {
  const lessonId = randomUUID();
  db.insert(schema.lessons)
    .values({
      id: lessonId,
      courseId,
      slug: chapter.slug,
      title: chapter.title,
      order: chapter.order,
      type: chapter.type,
      processMdx: chapter.processMdx,
      explanationMdx: chapter.explanationMdx,
      implementationMdx: chapter.implementationMdx,
      testingMdx: chapter.testingMdx,
      hintsMdx: chapter.hintsMdx,
      published: true,
    })
    .run();
}

console.log(`✓ Demo course seeded: "ABAP Data Fundamentals"`);
console.log(`  Chapters: ${chapters.map((c) => c.title).join(", ")}`);
sqlite.close();
