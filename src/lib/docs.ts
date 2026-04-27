export interface DocPage {
  slug: string
  title: string
  content: string
}

export interface DocSection {
  id: string
  title: string
  pages: DocPage[]
}

export interface DocBook {
  id: string
  title: string
  icon: string
  description: string
  sections: DocSection[]
}

// ── Developer Book ────────────────────────────────────────────────────────────

const DEVELOPER_BOOK: DocBook = {
  id: 'developer',
  title: 'Developer',
  icon: '💻',
  description: 'ABAP language, OOP, Open SQL, CDS, and code patterns',
  sections: [
    {
      id: 'getting-started',
      title: 'Getting Started',
      pages: [
        {
          slug: 'what-is-abap',
          title: 'What is ABAP?',
          content: `
ABAP (Advanced Business Application Programming) is a high-level programming language created and owned by SAP. It is used primarily to develop applications for the SAP ECC and SAP S/4HANA platforms — the enterprise resource planning systems used by thousands of organisations worldwide.

First released in the 1980s, ABAP has evolved considerably. Today it supports object-oriented programming, functional constructs, CDS (Core Data Services) for in-database processing, and tight integration with the SAP HANA in-memory database.

## Key characteristics

- **Interpreted on the ABAP runtime** — source code is compiled to byte-code and executed by the ABAP Virtual Machine (AVM) inside the application server.
- **Strongly typed** — every variable has a declared type, enforced at compile and runtime.
- **Integrated with SAP systems** — built-in statements for database access (Open SQL), user-interface generation (Dynpro, ALV, Fiori), and function module calls.
- **Backward compatible** — code written in the 1990s still runs today, though many older constructs are considered obsolete.

## Where ABAP runs

ABAP programs execute inside an **SAP Application Server (AS ABAP)** — a multi-tier runtime that manages work-processes, memory, database connections, and user sessions. For learning and experimentation without a full SAP system, tools like [abaplint](https://abaplint.org) and the **OpenABAP** transpiler (used by this playground) let you run ABAP in the browser.

\`\`\`abap
" A minimal ABAP program
REPORT z_hello_world.
WRITE 'Hello, ABAP world!'.
\`\`\`
`,
        },
        {
          slug: 'environment',
          title: 'Development Environment',
          content: `
There are several ways to write and run ABAP, depending on whether you have access to a full SAP system.

## ABAP in Eclipse (ADT)

The modern, recommended way to develop ABAP. **ABAP Development Tools (ADT)** is a set of Eclipse plugins provided by SAP that gives you syntax highlighting, code completion, refactoring, and integrated testing.

1. Install [Eclipse IDE](https://www.eclipse.org/downloads/)
2. Add the ADT update site via **Help → Install New Software**
3. Connect to your SAP system via a project

## SAP GUI / ABAP Workbench

The classic development environment accessed through SAP GUI. Transaction **SE38** opens the ABAP editor for programs; **SE24** is the Class Builder; **SE11** handles dictionary objects. While fully functional, the tooling is less ergonomic than ADT.

## OpenABAP (browser, no SAP needed)

The **bplean Playground** uses OpenABAP — an open-source ABAP transpiler that compiles a safe subset of ABAP to JavaScript and runs it directly in your browser. No SAP licence or system access required. This is the fastest way to try the examples in these docs.

\`\`\`abap
" Try this right in the Playground
DATA lv_name TYPE string VALUE 'World'.
WRITE |Hello, { lv_name }!|.
\`\`\`

## abap-cleaner & abaplint

- **abap-cleaner** — auto-formats ABAP code to the latest style guidelines.
- **abaplint** — a static analysis tool that checks your ABAP without needing an SAP system. Integrates with VS Code and CI pipelines.
`,
        },
        {
          slug: 'hello-world',
          title: 'Hello World',
          content: `
Every ABAP program starts with a **program declaration** statement. The most common type is \`REPORT\` for executable programs.

\`\`\`abap
REPORT z_hello_world.

WRITE 'Hello, World!'.
\`\`\`

Running this program sends the text to the SAP list output. In the playground, it appears in the output panel below the editor.

## Using string templates

String templates (the pipe syntax \`|...|\`) are the modern, readable way to build strings. Expressions inside \`{ }\` are evaluated at runtime.

\`\`\`abap
REPORT z_hello_template.

DATA lv_name TYPE string VALUE 'ABAP'.
DATA lv_year TYPE i VALUE 2025.

WRITE |Hello from { lv_name } in { lv_year }!|.
\`\`\`

## Output with NEW-LINE

\`WRITE\` does not add a line-break by default. Use \`NEW-LINE\` (or \`/\` in the \`WRITE\` options) to start a new line.

\`\`\`abap
REPORT z_multiline.

WRITE 'Line one'.
NEW-LINE.
WRITE 'Line two'.

" Shorthand using / in WRITE
WRITE: / 'Also line one',
       / 'Also line two'.
\`\`\`
`,
        },
      ],
    },
    {
      id: 'language-basics',
      title: 'Language Basics',
      pages: [
        {
          slug: 'data-types',
          title: 'Data Types',
          content: `
ABAP has a rich set of built-in types. They fall into two broad categories: **elementary** types that hold a single value, and **complex** types that group values together.

## Elementary types

| Type | Description | Example literal |
|------|-------------|-----------------|
| \`c\` | Character string (fixed length) | \`'ABC'\` |
| \`n\` | Numeric string (digits only) | \`'007'\` |
| \`i\` | Integer (4-byte) | \`42\` |
| \`int8\` | 8-byte integer | \`9999999999\` |
| \`p\` | Packed decimal (BCD) | \`3.14\` |
| \`f\` | Floating point (IEEE 754) | \`3.14\` |
| \`d\` | Date (YYYYMMDD) | \`'20250101'\` |
| \`t\` | Time (HHMMSS) | \`'143000'\` |
| \`string\` | Variable-length character string | \`\`text\`\` |
| \`xstring\` | Variable-length byte string | — |

\`\`\`abap
DATA lv_name   TYPE string.
DATA lv_count  TYPE i.
DATA lv_price  TYPE p DECIMALS 2.
DATA lv_today  TYPE d.

lv_name  = 'ABAP'.
lv_count = 100.
lv_price = '19.99'.
lv_today = sy-datum.   " sy-datum = today's date
\`\`\`

## String vs c

Use \`string\` for text of unknown or variable length. Use \`c\` only when you need a fixed-width field — typically when interfacing with fixed-format structures or older function modules.

## Numeric types

For money and quantities, prefer \`p DECIMALS n\` (packed decimal) over \`f\` (floating point), since \`p\` avoids the rounding errors inherent in binary floating point arithmetic.

\`\`\`abap
DATA lv_amount TYPE p LENGTH 10 DECIMALS 2.
lv_amount = '1234567.89'.
WRITE lv_amount.  " → 1,234,567.89
\`\`\`
`,
        },
        {
          slug: 'variables',
          title: 'Variables & Constants',
          content: `
## Declaring variables with DATA

The \`DATA\` statement declares a variable. Variables are initialised to their type's initial value (zero for numbers, spaces for characters, empty for strings).

\`\`\`abap
DATA lv_counter TYPE i.           " = 0
DATA lv_flag    TYPE abap_bool.   " = abap_false (' ')
DATA lv_text    TYPE string.      " = ''

" Inline initialisation (VALUE)
DATA lv_limit TYPE i VALUE 100.
DATA lv_prefix TYPE c LENGTH 3 VALUE 'SAP'.
\`\`\`

## Constants

Use \`CONSTANTS\` to declare values that cannot change after compilation.

\`\`\`abap
CONSTANTS c_max_records TYPE i     VALUE 1000.
CONSTANTS c_separator   TYPE c(1)  VALUE ';'.
\`\`\`

## Inline declarations (ABAP 7.40+)

From ABAP 7.40 onwards, you can declare variables inline with \`DATA(var)\`. This is the modern, preferred style.

\`\`\`abap
" Type is inferred from the right-hand side
DATA(lv_name)   = 'bplean'.
DATA(lv_length) = strlen( lv_name ).
DATA(ls_course) = VALUE zcourse( id = 1 title = 'ABAP Basics' ).
\`\`\`

## FIELD-SYMBOLS

Field-symbols are ABAP's version of pointers. They reference an existing variable and allow you to read or write through the reference. Useful inside \`LOOP AT\` for efficient in-place modification.

\`\`\`abap
DATA lt_numbers TYPE TABLE OF i.
APPEND 10 TO lt_numbers.
APPEND 20 TO lt_numbers.

FIELD-SYMBOLS <lv_num> TYPE i.
LOOP AT lt_numbers ASSIGNING <lv_num>.
  <lv_num> = <lv_num> * 2.   " doubles each value in-place
ENDLOOP.
\`\`\`
`,
        },
        {
          slug: 'operators',
          title: 'Operators & Expressions',
          content: `
## Arithmetic operators

\`\`\`abap
DATA lv_a TYPE i VALUE 10.
DATA lv_b TYPE i VALUE 3.
DATA lv_result TYPE i.

lv_result = lv_a + lv_b.   " 13
lv_result = lv_a - lv_b.   " 7
lv_result = lv_a * lv_b.   " 30
lv_result = lv_a / lv_b.   " 3  (integer division)
lv_result = lv_a MOD lv_b. " 1  (modulo)
lv_result = lv_a DIV lv_b. " 3  (integer division, explicit)
\`\`\`

## String operators

\`\`\`abap
DATA lv_first TYPE string VALUE 'Hello'.
DATA lv_last  TYPE string VALUE 'World'.

" Concatenation with &&
DATA(lv_full) = lv_first && ' ' && lv_last.

" String template (preferred)
DATA(lv_msg) = |{ lv_first } { lv_last }!|.

" String functions
DATA(lv_upper)  = to_upper( lv_full ).
DATA(lv_length) = strlen( lv_full ).
DATA(lv_sub)    = substring( val = lv_full off = 0 len = 5 ).
\`\`\`

## Comparison operators

\`\`\`abap
" Both symbolic and textual forms are valid
IF lv_a = 10.   " or EQ
IF lv_a <> 10.  " or NE
IF lv_a < 10.   " or LT
IF lv_a > 10.   " or GT
IF lv_a <= 10.  " or LE
IF lv_a >= 10.  " or GE
\`\`\`

## Predicate functions (ABAP 7.40+)

\`\`\`abap
IF line_exists( lt_items[ id = 42 ] ).
  WRITE 'Found item 42'.
ENDIF.

DATA(lv_idx) = line_index( lt_items[ id = 42 ] ).
\`\`\`
`,
        },
      ],
    },
    {
      id: 'control-flow',
      title: 'Control Flow',
      pages: [
        {
          slug: 'conditionals',
          title: 'Conditionals',
          content: `
## IF / ELSEIF / ELSE

\`\`\`abap
DATA lv_score TYPE i VALUE 75.

IF lv_score >= 90.
  WRITE 'Excellent'.
ELSEIF lv_score >= 60.
  WRITE 'Pass'.
ELSE.
  WRITE 'Fail'.
ENDIF.
\`\`\`

## CASE

Use \`CASE\` for branching on a single variable's value. More readable than a chain of \`ELSEIF\` when testing many specific values.

\`\`\`abap
DATA lv_day TYPE i VALUE 3.

CASE lv_day.
  WHEN 1.
    WRITE 'Monday'.
  WHEN 2.
    WRITE 'Tuesday'.
  WHEN 3.
    WRITE 'Wednesday'.
  WHEN OTHERS.
    WRITE 'Another day'.
ENDCASE.
\`\`\`

## COND operator (inline, ABAP 7.40+)

\`COND\` is an expression form of \`IF\`/\`ELSE\`. It can be used wherever an expression is expected.

\`\`\`abap
DATA(lv_label) = COND string(
  WHEN lv_score >= 90 THEN 'Excellent'
  WHEN lv_score >= 60 THEN 'Pass'
  ELSE                     'Fail'
).
\`\`\`

## SWITCH operator (inline, ABAP 7.40+)

\`SWITCH\` is the expression form of \`CASE\`.

\`\`\`abap
DATA(lv_name) = SWITCH string( lv_day
  WHEN 1 THEN 'Monday'
  WHEN 2 THEN 'Tuesday'
  WHEN 3 THEN 'Wednesday'
  ELSE        'Other'
).
\`\`\`
`,
        },
        {
          slug: 'loops',
          title: 'Loops',
          content: `
## DO loop

Executes a block a fixed number of times. \`sy-index\` holds the current iteration (starting at 1).

\`\`\`abap
DO 5 TIMES.
  WRITE: / sy-index, 'iterations done'.
ENDDO.
\`\`\`

## WHILE loop

Repeats while a condition is true.

\`\`\`abap
DATA lv_n TYPE i VALUE 1.

WHILE lv_n <= 10.
  WRITE: / lv_n.
  ADD 1 TO lv_n.
ENDWHILE.
\`\`\`

## LOOP AT internal table

The primary way to iterate internal tables. Use \`ASSIGNING\` for efficient in-place modification, or \`REFERENCE INTO\` for a reference. \`INTO\` copies the row.

\`\`\`abap
TYPES: BEGIN OF ty_person,
         name TYPE string,
         age  TYPE i,
       END OF ty_person.

DATA lt_people TYPE TABLE OF ty_person.
APPEND VALUE #( name = 'Alice' age = 30 ) TO lt_people.
APPEND VALUE #( name = 'Bob'   age = 25 ) TO lt_people.

LOOP AT lt_people ASSIGNING FIELD-SYMBOL(<ls_person>).
  WRITE: / <ls_person>-name, <ls_person>-age.
ENDLOOP.
\`\`\`

## WHERE clause

Filter rows inside the loop without an extra IF.

\`\`\`abap
LOOP AT lt_people ASSIGNING FIELD-SYMBOL(<ls>) WHERE age > 28.
  WRITE: / <ls>-name, 'is older than 28'.
ENDLOOP.
\`\`\`
`,
        },
        {
          slug: 'subroutines',
          title: 'Methods & Subroutines',
          content: `
Modern ABAP code is organised using **methods** in classes. The older \`FORM\`/\`PERFORM\` subroutine syntax still exists but is considered obsolete.

## Class methods (modern)

\`\`\`abap
CLASS lcl_math DEFINITION.
  PUBLIC SECTION.
    CLASS-METHODS:
      add
        IMPORTING iv_a        TYPE i
                  iv_b        TYPE i
        RETURNING VALUE(rv_result) TYPE i.
ENDCLASS.

CLASS lcl_math IMPLEMENTATION.
  METHOD add.
    rv_result = iv_a + iv_b.
  ENDMETHOD.
ENDCLASS.

DATA(lv_sum) = lcl_math=>add( iv_a = 3 iv_b = 4 ).
WRITE lv_sum.  " → 7
\`\`\`

## Function modules

Callable units stored in the function library (transaction SE37). Still very common for RFC-enabled interfaces and BAPI wrappers.

\`\`\`abap
CALL FUNCTION 'POPUP_TO_CONFIRM'
  EXPORTING
    titlebar      = 'Confirm'
    text_question = 'Are you sure?'
  IMPORTING
    answer        = DATA(lv_answer).
\`\`\`
`,
        },
      ],
    },
    {
      id: 'internal-tables',
      title: 'Internal Tables',
      pages: [
        {
          slug: 'table-types',
          title: 'Table Types',
          content: `
Internal tables are in-memory data containers — ABAP's equivalent of arrays or lists, but with built-in search, sort, and access semantics.

## STANDARD TABLE

The default. Rows are kept in insertion order; duplicates are allowed. Access by index is O(1); access by key is O(n).

\`\`\`abap
DATA lt_names TYPE TABLE OF string.
APPEND 'Alice' TO lt_names.
APPEND 'Bob'   TO lt_names.
\`\`\`

## SORTED TABLE

Rows are kept in ascending key order automatically. Binary search is used automatically — O(log n).

\`\`\`abap
TYPES ty_items TYPE SORTED TABLE OF string
  WITH UNIQUE KEY table_line.

DATA lt_items TYPE ty_items.
INSERT 'Zebra' INTO TABLE lt_items.
INSERT 'Apple' INTO TABLE lt_items.
" lt_items is now: Apple, Zebra
\`\`\`

## HASHED TABLE

Uses an internal hash map. Access by key is O(1) on average. Must declare a \`UNIQUE KEY\`. No index access.

\`\`\`abap
TYPES: BEGIN OF ty_map,
         key   TYPE string,
         value TYPE string,
       END OF ty_map.

DATA lt_map TYPE HASHED TABLE OF ty_map
  WITH UNIQUE KEY key.

INSERT VALUE #( key = 'lang' value = 'ABAP' ) INTO TABLE lt_map.
\`\`\`

## Choosing the right type

| Need | Use |
|------|-----|
| Order matters, duplicates OK | \`STANDARD TABLE\` |
| Fast key lookup, ordered | \`SORTED TABLE\` |
| Fast key lookup, order irrelevant | \`HASHED TABLE\` |
`,
        },
        {
          slug: 'table-operations',
          title: 'CRUD Operations',
          content: `
## Adding rows

\`\`\`abap
DATA lt_nums TYPE TABLE OF i.

APPEND 10 TO lt_nums.
APPEND 20 TO lt_nums.

" VALUE constructor — create and populate in one line
DATA lt_words TYPE TABLE OF string.
lt_words = VALUE #( ( |Hello| ) ( |World| ) ).
\`\`\`

## Reading rows

\`\`\`abap
" By index
DATA(lv_first) = lt_nums[ 1 ].

" By key
DATA(ls_item) = lt_map[ key = 'lang' ].

" Safe read — no exception if not found
DATA(lv_val) = VALUE #( lt_map[ key = 'missing' ]-value OPTIONAL ).
\`\`\`

## Modifying rows

\`\`\`abap
lt_nums[ 1 ] = 99.

MODIFY TABLE lt_map FROM VALUE #( key = 'lang' value = 'ABAP 7.57' ).
\`\`\`

## Deleting rows

\`\`\`abap
DELETE lt_nums INDEX 1.
DELETE TABLE lt_map FROM VALUE #( key = 'lang' ).
DELETE lt_nums WHERE table_line > 50.
\`\`\`
`,
        },
        {
          slug: 'table-searching',
          title: 'Sorting & Searching',
          content: `
## SORT

\`\`\`abap
TYPES: BEGIN OF ty_emp,
         name   TYPE string,
         salary TYPE p DECIMALS 2,
       END OF ty_emp.

DATA lt_emp TYPE TABLE OF ty_emp.

SORT lt_emp BY salary DESCENDING name ASCENDING.
\`\`\`

## Table expressions (ABAP 7.40+)

\`\`\`abap
TRY.
  DATA(ls) = lt_emp[ name = 'Bob' ].
  WRITE ls-salary.
CATCH cx_sy_itab_line_not_found.
  WRITE 'Not found'.
ENDTRY.
\`\`\`

## REDUCE — aggregate expressions

\`\`\`abap
DATA(lv_total) = REDUCE p( INIT sum TYPE p DECIMALS 2
                            FOR  ls IN lt_emp
                            NEXT sum = sum + ls-salary ).
WRITE lv_total.
\`\`\`

## FILTER — create subset table

\`\`\`abap
DATA(lt_high_earners) = FILTER #( lt_emp WHERE salary > 50000 ).
\`\`\`
`,
        },
      ],
    },
    {
      id: 'oo-abap',
      title: 'Object-Oriented ABAP',
      pages: [
        {
          slug: 'classes',
          title: 'Classes & Objects',
          content: `
ABAP's object-oriented model is based on classes and objects, following concepts similar to Java. A class separates its **definition** (declaration) from its **implementation** (method bodies).

## Class structure

\`\`\`abap
CLASS lcl_bank_account DEFINITION.
  PUBLIC SECTION.
    METHODS:
      constructor  IMPORTING iv_owner   TYPE string
                             iv_balance TYPE p DECIMALS 2 DEFAULT 0,
      deposit      IMPORTING iv_amount  TYPE p DECIMALS 2,
      get_balance  RETURNING VALUE(rv_balance) TYPE p DECIMALS 2.
  PRIVATE SECTION.
    DATA mv_owner   TYPE string.
    DATA mv_balance TYPE p DECIMALS 2.
ENDCLASS.

CLASS lcl_bank_account IMPLEMENTATION.
  METHOD constructor.
    mv_owner   = iv_owner.
    mv_balance = iv_balance.
  ENDMETHOD.
  METHOD deposit.
    mv_balance = mv_balance + iv_amount.
  ENDMETHOD.
  METHOD get_balance.
    rv_balance = mv_balance.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Creating instances

\`\`\`abap
DATA(lo_account) = NEW lcl_bank_account( iv_owner = 'Alice' iv_balance = 1000 ).
lo_account->deposit( iv_amount = 250 ).
WRITE lo_account->get_balance( ).   " → 1250
\`\`\`
`,
        },
        {
          slug: 'interfaces',
          title: 'Interfaces',
          content: `
Interfaces define a contract — a set of method signatures that implementing classes must fulfil.

## Defining and implementing

\`\`\`abap
INTERFACE lif_drawable.
  METHODS draw.
  METHODS get_area RETURNING VALUE(rv_area) TYPE f.
ENDINTERFACE.

CLASS lcl_circle DEFINITION.
  PUBLIC SECTION.
    INTERFACES lif_drawable.
    METHODS constructor IMPORTING iv_radius TYPE f.
  PRIVATE SECTION.
    DATA mv_radius TYPE f.
ENDCLASS.

CLASS lcl_circle IMPLEMENTATION.
  METHOD constructor.
    mv_radius = iv_radius.
  ENDMETHOD.
  METHOD lif_drawable~draw.
    WRITE |Drawing circle with radius { mv_radius }|.
  ENDMETHOD.
  METHOD lif_drawable~get_area.
    rv_area = 3.14159 * mv_radius * mv_radius.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Using an interface reference

\`\`\`abap
DATA lo_shape TYPE REF TO lif_drawable.
lo_shape = NEW lcl_circle( iv_radius = '5.0' ).
lo_shape->draw( ).
WRITE lo_shape->get_area( ).
\`\`\`
`,
        },
        {
          slug: 'inheritance',
          title: 'Inheritance',
          content: `
A subclass inherits all public and protected members of its superclass and can override methods.

\`\`\`abap
CLASS lcl_animal DEFINITION.
  PUBLIC SECTION.
    METHODS speak RETURNING VALUE(rv_sound) TYPE string.
  PROTECTED SECTION.
    DATA mv_name TYPE string.
ENDCLASS.

CLASS lcl_dog DEFINITION INHERITING FROM lcl_animal.
  PUBLIC SECTION.
    METHODS constructor IMPORTING iv_name TYPE string.
    METHODS speak REDEFINITION.
ENDCLASS.

CLASS lcl_dog IMPLEMENTATION.
  METHOD constructor.
    mv_name = iv_name.
  ENDMETHOD.
  METHOD speak.
    rv_sound = 'Woof!'.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Abstract and final

\`\`\`abap
CLASS lcl_shape DEFINITION ABSTRACT.
  PUBLIC SECTION.
    METHODS get_area ABSTRACT RETURNING VALUE(rv_area) TYPE f.
ENDCLASS.

CLASS lcl_rect DEFINITION FINAL INHERITING FROM lcl_shape.
  " must implement get_area
ENDCLASS.
\`\`\`
`,
        },
        {
          slug: 'exceptions',
          title: 'Exceptions',
          content: `
Modern ABAP uses class-based exceptions. Exception classes inherit from \`CX_STATIC_CHECK\`, \`CX_DYNAMIC_CHECK\`, or \`CX_NO_CHECK\`.

## Raising and catching

\`\`\`abap
TRY.
  lo_account->deposit( iv_amount = -50 ).
CATCH lcx_invalid_amount INTO DATA(lx_exc).
  WRITE |Invalid amount: { lx_exc->mv_amount }|.
CATCH cx_root INTO DATA(lx_any).
  WRITE |Unexpected error: { lx_any->get_text( ) }|.
ENDTRY.
\`\`\`

## Custom exception class

\`\`\`abap
CLASS lcx_not_found DEFINITION
  INHERITING FROM cx_static_check.
  PUBLIC SECTION.
    DATA mv_key TYPE string READ-ONLY.
    METHODS constructor IMPORTING iv_key TYPE string.
ENDCLASS.

CLASS lcx_not_found IMPLEMENTATION.
  METHOD constructor.
    SUPER->constructor( ).
    mv_key = iv_key.
  ENDMETHOD.
ENDCLASS.
\`\`\`
`,
        },
      ],
    },
    {
      id: 'abap-for-hana',
      title: 'ABAP for HANA',
      pages: [
        {
          slug: 'open-sql',
          title: 'Open SQL',
          content: `
Open SQL is ABAP's database-abstraction layer. It translates ABAP SELECT statements into native SQL for the underlying database.

## Basic SELECT

\`\`\`abap
SELECT *
  FROM scarr
  INTO TABLE @DATA(lt_carriers).

SELECT carrid, carrname
  FROM scarr
  WHERE carrid IN ('LH', 'AA', 'UA')
  INTO TABLE @DATA(lt_result)
  ORDER BY carrname.
\`\`\`

## Single row

\`\`\`abap
SELECT SINGLE *
  FROM scarr
  WHERE carrid = 'LH'
  INTO @DATA(ls_carrier).

IF sy-subrc = 0.
  WRITE ls_carrier-carrname.
ENDIF.
\`\`\`

## Joins

\`\`\`abap
SELECT s~carrid, s~connid, c~carrname
  FROM spfli AS s
  INNER JOIN scarr AS c ON s~carrid = c~carrid
  WHERE s~cityfrom = 'FRANKFURT'
  INTO TABLE @DATA(lt_flights).
\`\`\`

## Aggregates

\`\`\`abap
SELECT carrid, COUNT(*) AS num_flights, MAX( distance ) AS max_dist
  FROM spfli
  GROUP BY carrid
  HAVING COUNT(*) > 5
  INTO TABLE @DATA(lt_stats).
\`\`\`
`,
        },
        {
          slug: 'cds-views',
          title: 'Core Data Services',
          content: `
Core Data Services (CDS) are SAP's framework for defining semantically rich data models directly in the database layer.

## Basic CDS view

\`\`\`sql
@AbapCatalog.sqlViewName: 'ZFLIGHT_V'
@EndUserText.label: 'Flight Connection View'
define view Z_Flight_Connection as
  select from spfli as f
  inner join  scarr as c on f.carrid = c.carrid
{
  f.carrid,
  c.carrname,
  f.connid,
  f.cityfrom,
  f.cityto,
  f.distance
}
\`\`\`

## Associations

Associations are lazy-join declarations. The join is only executed if the associated fields are actually accessed.

\`\`\`sql
define view Z_Booking as
  select from sbook as b
  association [0..1] to scarr as _Carrier
    on $projection.carrid = _Carrier.carrid
{
  b.carrid,
  b.connid,
  b.bookid,
  _Carrier
}
\`\`\`

## Consuming a CDS view in ABAP

\`\`\`abap
SELECT *
  FROM z_flight_connection
  WHERE cityfrom = 'FRANKFURT'
  INTO TABLE @DATA(lt_flights).
\`\`\`
`,
        },
        {
          slug: 'amdp',
          title: 'AMDP & HANA SQL',
          content: `
AMDP (ABAP Managed Database Procedures) allows you to write SQLScript directly inside ABAP classes. The procedure executes natively in the HANA database engine.

## AMDP class definition

The class must implement the marker interface \`IF_AMDP_MARKER_HDB\`.

\`\`\`abap
CLASS zcl_flight_analytics DEFINITION PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_amdp_marker_hdb.

    TYPES: BEGIN OF ty_result,
             carrid     TYPE s_carr_id,
             num_seats  TYPE i,
           END OF ty_result.
    TYPES tt_result TYPE TABLE OF ty_result.

    CLASS-METHODS get_popular_routes
      IMPORTING iv_min_seats TYPE i
      EXPORTING et_result    TYPE tt_result.
ENDCLASS.
\`\`\`

## AMDP implementation

\`\`\`abap
CLASS zcl_flight_analytics IMPLEMENTATION.
  METHOD get_popular_routes
    BY DATABASE PROCEDURE
    FOR HDB
    LANGUAGE SQLSCRIPT
    USING spfli.

    et_result = SELECT carrid,
                       SUM(seatsmax) AS num_seats
                FROM   spfli
                GROUP BY carrid
                HAVING SUM(seatsmax) > :iv_min_seats
                ORDER BY num_seats DESC;
  ENDMETHOD.
ENDCLASS.
\`\`\`
`,
        },
      ],
    },
    {
      id: 'code-snippets',
      title: 'Code Snippets',
      pages: [
        {
          slug: 'snippet-strings',
          title: 'String Operations',
          content: `
Practical string manipulation snippets ready to paste and adapt.

## Split a string into a table

\`\`\`abap
DATA lt_parts TYPE TABLE OF string.
SPLIT 'alpha,beta,gamma' AT ',' INTO TABLE lt_parts.
\`\`\`

## Search and replace

\`\`\`abap
DATA lv_text TYPE string VALUE 'Hello World'.
REPLACE ALL OCCURRENCES OF 'l' IN lv_text WITH 'L'.
\`\`\`

## Trim and condense whitespace

\`\`\`abap
DATA lv_raw TYPE string VALUE '  spaces   everywhere  '.
lv_raw = condense( val = lv_raw del = ' ' ).  " → 'spaces everywhere'
\`\`\`

## Pad and format numbers as strings

\`\`\`abap
DATA lv_n TYPE i VALUE 42.
DATA(lv_padded) = |{ lv_n WIDTH = 6 ALIGN = RIGHT PAD = '0' }|.  " → '000042'

DATA lv_price TYPE p DECIMALS 2 VALUE '1234.5'.
DATA(lv_formatted) = |{ lv_price DECIMALS = 2 }|.                 " → '1234.50'
\`\`\`
`,
        },
        {
          slug: 'snippet-dates',
          title: 'Date & Time',
          content: `
## Get today and calculate offsets

\`\`\`abap
DATA lv_in_30 TYPE d.
lv_in_30 = sy-datum + 30.
WRITE: / sy-datum, lv_in_30.
\`\`\`

## Convert date to human-readable string

\`\`\`abap
DATA lv_date TYPE d VALUE '20250115'.
DATA(lv_iso) = |{ lv_date DATE = ISO }|.   " → '2025-01-15'
\`\`\`

## Difference between two dates in days

\`\`\`abap
DATA lv_start TYPE d VALUE '20250101'.
DATA lv_end   TYPE d VALUE '20250401'.
DATA(lv_days) = lv_end - lv_start.   " → 90
\`\`\`

## Current time and timestamp

\`\`\`abap
DATA lv_ts TYPE timestamp.
GET TIME STAMP FIELD lv_ts.
DATA(lv_ts_str) = |{ lv_ts TIMESTAMP = ISO }|.  " 2025-01-15T14:30:00Z
\`\`\`
`,
        },
        {
          slug: 'snippet-error-handling',
          title: 'Error Handling Patterns',
          content: `
## Wrap risky code with TRY / CATCH

\`\`\`abap
TRY.
  DATA(lv_result) = 10 / 0.
CATCH cx_sy_zerodivide.
  WRITE 'Division by zero'.
  lv_result = 0.
ENDTRY.
\`\`\`

## Check sy-subrc after Open SQL

\`\`\`abap
SELECT SINGLE *
  FROM scarr
  WHERE carrid = @lv_id
  INTO @DATA(ls_carrier).

IF sy-subrc <> 0.
  RAISE EXCEPTION NEW lcx_not_found( iv_key = lv_id ).
ENDIF.
\`\`\`
`,
        },
      ],
    },
  ],
}

// ── Functional Book ───────────────────────────────────────────────────────────

const FUNCTIONAL_BOOK: DocBook = {
  id: 'functional',
  title: 'Functional',
  icon: '⚙️',
  description: 'MM, SD, EWM, FI, CO — SAP functional modules explained',
  sections: [
    {
      id: 'mm',
      title: 'Materials Management (MM)',
      pages: [
        {
          slug: 'mm-overview',
          title: 'MM Overview',
          content: `
Materials Management (MM) is the SAP module responsible for procurement, inventory management, and invoice verification. It sits at the core of supply chain operations and integrates tightly with SD, FI, WM/EWM, and PP.

## Organisational structure

| Level | Description |
|-------|-------------|
| **Client** | Highest level — represents the enterprise |
| **Company Code** | Legal entity for financial accounting |
| **Plant** | Production or distribution facility |
| **Storage Location** | Physical area within a plant for stock |
| **Purchasing Organisation** | Responsible for negotiating with vendors |
| **Purchasing Group** | Buyer group within a purchasing org |

A **Plant** is the central org unit in MM. Each plant belongs to a company code, and all inventory transactions (goods receipts, goods issues, transfers) happen at plant level.

## Core processes

1. **Procurement** — Requisition → Purchase Order → Goods Receipt → Invoice Verification
2. **Inventory Management** — Goods movements, stock transfers, physical inventory
3. **Valuation** — Moving average price (MAP) or standard price for material valuation
4. **Vendor Management** — Vendor master, info records, source lists

## Key master data

- **Material Master** (MM60) — Central record describing a material. Has multiple views: Basic Data, Purchasing, MRP, Plant Data/Storage, Accounting, Costing.
- **Vendor Master** (XK01) — Supplier data including bank details, payment terms, and purchasing-specific data.
- **Purchasing Info Record** (ME11) — Links a material to a vendor with a negotiated price and delivery lead time.
- **Source List** (ME01) — Defines allowed vendors for a material at a specific plant.

## Key transaction codes

| TC | Purpose |
|----|---------|
| MM01 | Create material master |
| XK01 | Create vendor master |
| ME11 | Create purchasing info record |
| ME51N | Create purchase requisition |
| ME21N | Create purchase order |
| MIGO | Goods movements (receipt, issue, transfer) |
| MIRO | Logistics invoice verification |
| MB52 | Warehouse stocks overview |
`,
        },
        {
          slug: 'mm-procurement',
          title: 'Procurement Process',
          content: `
The standard procurement cycle in SAP MM is called the **Procure-to-Pay (P2P)** process. It starts with a need and ends with payment to the vendor.

## Process flow

\`\`\`
Purchase Requisition (ME51N)
        ↓
  Request for Quotation (ME41) — optional
        ↓
   Purchase Order (ME21N)
        ↓
   Goods Receipt (MIGO — mvt 101)
        ↓
 Invoice Verification (MIRO)
        ↓
   Payment (via FI — F110)
\`\`\`

## Purchase Requisition (PR)

A PR is an internal document requesting the purchase of a material or service. It can be created manually (ME51N) or automatically by MRP.

Key fields: material, quantity, delivery date, plant, storage location, account assignment (cost center, WBS element).

## Purchase Order (PO)

The PO is a legally binding document sent to the vendor. It can reference a PR, contract, or be created freely (ME21N).

**Outline agreements** are long-term purchasing arrangements:
- **Contract** (ME31K) — framework with total quantity or value limit
- **Scheduling Agreement** (ME31L) — delivery schedule over a period

## Goods Receipt (GR) — Movement Type 101

When goods arrive, a goods receipt is posted in MIGO against the PO. This:
- Increases unrestricted stock at the plant/storage location
- Creates an accounting document (stock account Dr, GR/IR clearing Cr)
- Updates the PO history

**3-way match** (verification triangle): PO quantity/price ↔ GR quantity ↔ Invoice quantity/price.

## Invoice Verification (MIRO)

The vendor invoice is matched against the PO and GR. Tolerances are configurable. If the invoice matches within tolerance, it is posted automatically; otherwise, it is blocked for manual release.

Posting: Vendor account Cr, GR/IR clearing Dr.

## Movement types reference

| Movement Type | Description |
|--------------|-------------|
| 101 | Goods receipt against PO |
| 102 | Reversal of GR |
| 122 | Return to vendor |
| 161 | GR for returns PO |
| 501 | Receipt without PO (free) |
`,
        },
        {
          slug: 'mm-inventory',
          title: 'Inventory Management',
          content: `
Inventory Management in SAP MM handles all physical stock movements — receipts, issues, transfers, and adjustments. All movements are documented in the **Material Document** and trigger accounting entries.

## Stock types

| Stock Type | Description |
|-----------|-------------|
| **Unrestricted** | Available for use/sale |
| **Quality Inspection** | Awaiting QM decision |
| **Blocked** | Not available — damaged or under hold |
| **Restricted-Use** | Batch-restricted (special procurement) |
| **In Transit** | Stock transferred between plants/SLoc in transit |
| **Consignment** | Vendor-owned stock at your premises |

## Goods movements (MIGO)

The MIGO transaction is used for all stock transactions. The movement type determines the business context.

**Common movement types:**

| MT | Description |
|----|-------------|
| 101 | GR for purchase order |
| 201 | Goods issue to cost center |
| 261 | Goods issue to production order |
| 301 | Transfer between plants (one-step) |
| 303/305 | Transfer between plants (two-step) |
| 311/313 | Transfer between storage locations |
| 601 | Goods issue for delivery (SD) |
| 701 | Posting change (e.g., unrestricted → blocked) |

## Physical Inventory

Physical inventory (stocktaking) is managed in transactions MI01–MI07.

Process:
1. **MI01** — Create physical inventory document (selects materials to count)
2. **MI04** — Enter count results
3. **MI07** — Post inventory differences (adjusts book stock to counted quantity)

Difference postings generate accounting entries to an inventory adjustment account.

## Special stock

**Project Stock** (WBS element), **Sales Order Stock**, **Consignment Stock**, and **Returnable Packaging** are managed as special stock categories. They appear in MB52/MMBE alongside regular stock but require the appropriate movement types (e.g., 411 to transfer consignment stock to own stock).

## Stock overview

Transaction **MMBE** shows the complete stock overview for a material: all plants, storage locations, and stock types in a single hierarchical view.
`,
        },
      ],
    },
    {
      id: 'sd',
      title: 'Sales & Distribution (SD)',
      pages: [
        {
          slug: 'sd-overview',
          title: 'SD Overview',
          content: `
Sales & Distribution (SD) manages the entire sales process from customer inquiry to billing and payment collection. It integrates closely with MM (stock depletion), FI (revenue posting), and PP (availability check).

## Organisational structure

| Level | Description |
|-------|-------------|
| **Sales Organisation** | Legal selling entity; defines liability for sold goods |
| **Distribution Channel** | How goods reach the customer (wholesale, retail, direct) |
| **Division** | Product line or group (machinery, services, spare parts) |
| **Sales Area** | The combination of Sales Org + Distribution Channel + Division |
| **Sales Office** | Geographic sales area within a sales org |
| **Sales Group** | Team of sales reps within a sales office |

The **Sales Area** is the key combination. Customer masters, material masters, and pricing conditions must be maintained per sales area.

## Master data

- **Customer Master** (XD01) — General data, company code data (payment terms), and sales area data (pricing, shipping conditions, incoterms).
- **Material Master** — Sales views define delivering plant, item category group, and account assignment group for revenue.
- **Condition Records** — Store pricing, discount, and surcharge data linked to combinations of customer, material, price list, etc.
- **Customer-Material Info Record** — Maps a customer's part number to your material number.

## Key transaction codes

| TC | Purpose |
|----|---------|
| XD01 | Create customer master |
| VA01 | Create sales order |
| VA11 | Create inquiry |
| VA21 | Create quotation |
| VL01N | Create outbound delivery |
| VF01 | Create billing document |
| VK11 | Create pricing condition record |
| VD51 | Customer-material info record |

## Integration points

- **MM**: Availability check (ATP) reads stock; goods issue reduces inventory.
- **FI**: Billing creates FI document; accounts receivable updated.
- **PP**: Transfer of requirements triggers production planning.
- **CO-PA**: Revenue and costs flow to profitability analysis.
`,
        },
        {
          slug: 'sd-order-to-cash',
          title: 'Order-to-Cash Process',
          content: `
The Order-to-Cash (O2C) cycle describes the end-to-end flow from a customer's order through delivery, invoicing, and receipt of payment.

## Process flow

\`\`\`
Inquiry (VA11) — optional
      ↓
Quotation (VA21) — optional
      ↓
 Sales Order (VA01)
      ↓
Outbound Delivery (VL01N)
      ↓
 Picking / Transfer Order
      ↓
  Goods Issue (VL02N)
      ↓
  Billing (VF01)
      ↓
Payment (FI — incoming payment)
\`\`\`

## Sales Order (VA01)

The sales order is the central document. Key tabs:
- **Overview** — sold-to party, ship-to party, requested delivery date
- **Item detail** — material, quantity, plant, shipping point
- **Schedule Lines** — confirmed delivery dates and quantities from ATP
- **Conditions** — calculated price from the pricing procedure

**Item categories** determine the behaviour of each line: standard item (TAN), free-of-charge (TANN), returns (REN), service (TAD).

**Schedule lines** hold the confirmed quantity/date. Multiple schedule lines allow partial deliveries.

## Outbound Delivery (VL01N)

Created from one or more sales orders. The delivery contains:
- Picking quantity and storage location
- Shipping point, route, and transport
- Partial delivery indicators

**Goods Issue** (in VL02N or VL06G) reduces unrestricted stock (movement type 601) and posts revenue accrual in some configurations.

## Billing (VF01)

The billing document transfers the delivery data into a financial invoice. It:
- Creates the FI accounting document (customer Dr, revenue Cr, tax Cr)
- Updates CO-PA with revenue and cost data
- Can be collective-billed across multiple deliveries

**Billing types**: F2 (standard invoice), G2 (credit memo), L2 (debit memo), RE (returns credit).

## Returns process

Customer returns follow the reverse flow:
1. Returns order (VA01 with order type RE)
2. Returns delivery (VL01N with delivery type LR)
3. Goods receipt (movement type 651 or 653)
4. Credit memo (VF01 with billing type RE)
`,
        },
        {
          slug: 'sd-pricing',
          title: 'Pricing & Conditions',
          content: `
SAP SD pricing is based on the **condition technique** — a flexible framework that determines prices, discounts, surcharges, and taxes by evaluating a sequence of condition records.

## The condition technique

The pricing engine works through four linked objects:

| Object | Purpose |
|--------|---------|
| **Condition Type** | Defines what is calculated (price, discount, freight, tax) |
| **Access Sequence** | The search order to find a condition record |
| **Pricing Procedure** | The ordered list of condition types with calculation rules |
| **Condition Record** | The actual value, stored per key combination |

## Condition types

Common standard condition types:

| CT | Description |
|----|-------------|
| PR00 | Base price |
| K004 | Material discount (%) |
| K005 | Customer/material discount |
| RA00 | Header discount (%) |
| MWST | Output tax |
| KF00 | Freight surcharge |

Configuration: SPRO → Sales and Distribution → Basic Functions → Pricing → Pricing Control.

## Access sequence

An access sequence defines the "search keys" tried in order. For example, the access sequence for K005 might be:
1. Customer + Material
2. Customer + Material Group
3. Customer + Division

The first combination that yields a condition record wins.

## Pricing procedure

The pricing procedure (e.g., RVAA01) lists all condition types with:
- **Step / Counter** — calculation order
- **From/To** — subtotal references for percentage calculation
- **Requirement** — a routine that determines whether the step applies
- **Alt Calc Type** — custom formula for the calculated value

## Creating condition records (VK11)

\`\`\`
Transaction VK11:
  Condition Type: PR00
  Key combination: Sales Org / Distrib. Channel / Material

  → Enter price: €50.00 per EA
  → Validity: 01.01.2025 – 31.12.2025
\`\`\`

Condition records can be maintained with scales (volume discounts) and supplements (additional conditions triggered together).

## Rebates

Rebate agreements (VBO1) accrue credit over a period based on customer revenue and are settled periodically by creating a credit memo.
`,
        },
      ],
    },
    {
      id: 'ewm',
      title: 'Extended Warehouse Mgmt (EWM)',
      pages: [
        {
          slug: 'ewm-overview',
          title: 'EWM Overview',
          content: `
Extended Warehouse Management (EWM) is SAP's advanced warehouse system, replacing the older Warehouse Management (WM) module. EWM provides granular control over warehouse processes including putaway strategies, wave management, labour management, and yard management.

## EWM vs. Classic WM

| Feature | Classic WM | EWM |
|---------|-----------|-----|
| Integration | Via MM | Event-based integration with S/4HANA |
| Deployment | SAP ECC / S/4HANA (decentralised or embedded) | Embedded in S/4HANA (or decentralised) |
| Granularity | Transfer order level | Warehouse task + warehouse order level |
| Process control | Basic strategies | Wave management, slotting, labour mgmt |
| RF / mobile | Limited | Full RF framework |

## Warehouse structure

\`\`\`
Warehouse Number
  └─ Warehouse Process Type
  └─ Section
       └─ Storage Type (e.g., High Rack, Fixed Bin, Bulk)
            └─ Storage Bin (individual location, e.g., 01-001-002)
\`\`\`

**Storage Section** groups bins by physical area or climate zone.
**Storage Type** defines the type of storage (rack, floor, hazmat, etc.) and the putaway/removal strategies for it.
**Storage Bin** is the finest addressable location.

## Key concepts

- **Warehouse Task (WT)** — The atomic instruction: move a quantity of a product from a source bin to a destination bin.
- **Warehouse Order (WO)** — A group of warehouse tasks assigned to one resource (worker or robot).
- **Handling Unit (HU)** — A physical unit with packaging material (pallet, box), tracked by HU number.
- **Product** — EWM's term for material; linked to the S/4HANA material number.

## Integration with S/4HANA

In **embedded EWM** (the standard in S/4HANA), EWM and S/4HANA run in the same system. Inbound deliveries in MM automatically trigger EWM inbound delivery documents. Goods receipts are posted back to MM inventory after the warehouse task confirms putaway.

## Key transaction codes / Fiori apps

| TC / App | Purpose |
|----------|---------|
| /SCWM/MON | EWM Monitor (central cockpit) |
| /SCWM/PRDI | Create inbound delivery |
| /SCWM/PRDO | Create outbound delivery order |
| /SCWM/TO | Create/confirm warehouse task manually |
| /SCWM/BINP | Bin status report |
`,
        },
        {
          slug: 'ewm-inbound',
          title: 'Inbound Processes',
          content: `
Inbound processing in EWM covers the receipt of goods from an external vendor or a plant-to-plant transfer, through physical putaway into a storage bin.

## Inbound process flow

\`\`\`
Vendor ships goods
        ↓
Advanced Shipping Notification (ASN) — optional
        ↓
Inbound Delivery created in EWM
(triggered from S/4HANA PO / MM inbound delivery)
        ↓
Goods receipt posting (EWM + S/4HANA)
        ↓
 Putaway warehouse task created
        ↓
 Task confirmed (bin assigned, HU moved)
        ↓
Stock available in storage bin
\`\`\`

## Inbound delivery document

The EWM inbound delivery mirrors the S/4HANA inbound delivery. It contains:
- Vendor information
- Expected materials and quantities
- Delivery date and unloading point
- Handling unit structure (if packed)

You can create it manually in /SCWM/PRDI or receive it automatically from the integration layer.

## Putaway strategies

Putaway strategies determine which bin to assign when goods are received. Configured per storage type:

| Strategy | Behaviour |
|----------|-----------|
| **Fixed Bin** | Product always goes to pre-defined bin |
| **Open Storage** | First available bin of sufficient size |
| **Addition to Existing Stock** | Bin that already has the same product |
| **Bulk Storage** | Stack by product in bulk area |
| **Shelf Life** | Bin assignment considers BBD/MFD |
| **Slotting-Driven** | Bin suggested by slotting result |

## Goods receipt posting

The goods receipt confirms physical arrival. In embedded EWM, posting in EWM triggers the corresponding MM goods receipt (movement type 101), updating unrestricted stock in S/4HANA.

If HUs are used, each pallet/box is tracked through the putaway with its unique HU number.

## Expected Goods Receipt (EGR)

For planned deliveries from ASNs, EWM can pre-build the warehouse tasks before the physical arrival, enabling faster processing at the dock.
`,
        },
        {
          slug: 'ewm-outbound',
          title: 'Outbound Processes',
          content: `
Outbound processing covers all movements from picking stock out of storage through packing and the final goods issue to the customer or destination.

## Outbound process flow

\`\`\`
Sales Order / Stock Transfer Order
        ↓
Outbound Delivery created (S/4HANA SD)
        ↓
Outbound Delivery Order (ODO) in EWM
        ↓
Wave creation & assignment
        ↓
Pick warehouse tasks created
        ↓
Picking confirmed (goods removed from bin)
        ↓
Packing (optional — HU building)
        ↓
Goods Issue posted (EWM + S/4HANA mvt 601)
        ↓
Delivery shipped to customer
\`\`\`

## Wave management

Waves group multiple outbound delivery orders for coordinated picking. A wave release schedule can run automatically at defined times or be triggered manually (/SCWM/WAVE).

Wave templates define:
- Selection criteria (delivery priority, route, staging area)
- Maximum number of warehouse orders per wave
- Release time / deadline

## Removal strategies

Removal (picking) strategies determine which bin to pick from:

| Strategy | Description |
|----------|-------------|
| **FIFO** | First bin with oldest stock date |
| **FEFO** | First expiry — picks soonest BBD first |
| **LIFO** | Last in, first out |
| **Partial Quantities First** | Clear partially-full bins first |
| **Fixed Bin** | Always pick from designated bin |

## Packing

Packing builds handling units for shipping. EWM tracks:
- Which HUs are packed into which outer packaging
- Total weight and volume per HU
- Dangerous goods classification

Packing can be triggered automatically (packing specifications) or manually at a packing workstation.

## Goods Issue

Goods issue in EWM updates the stock in the warehouse (removes from bin) and triggers the corresponding MM goods issue in S/4HANA (movement type 601), reducing inventory and enabling SD billing.

## Pick Denial

If a picker cannot find stock in the directed bin, they post a **pick denial**. EWM then searches for an alternative bin using the removal strategy. If no stock is found, the quantity is reported to the supervisor via the EWM Monitor.
`,
        },
      ],
    },
    {
      id: 'fi',
      title: 'Financial Accounting (FI)',
      pages: [
        {
          slug: 'fi-overview',
          title: 'FI Overview',
          content: `
Financial Accounting (FI) is the central SAP module for external financial reporting. It records all business transactions in a legally compliant way and provides the basis for financial statements (balance sheet, P&L).

## Organisational structure

| Level | Description |
|-------|-------------|
| **Client** | SAP system level — all company codes share master data |
| **Company Code** | Independent legal entity; produces its own financial statements |
| **Chart of Accounts (COA)** | List of all GL accounts used by a company code |
| **Fiscal Year Variant** | Defines the accounting periods (calendar or non-calendar year) |
| **Posting Period Variant** | Controls which periods are open for posting |

Multiple company codes can share the same COA and fiscal year variant. Cross-company-code transactions are automatically balanced.

## General Ledger (GL)

The GL is the backbone of FI. Every financial transaction creates a **FI document** with:
- **Document Header** — document type, company code, posting date, reference
- **Line Items** — GL account, debit/credit amount, assignment, cost center

**Account types**: Asset (A), Vendor (K), Customer (D), Material (M), GL Account (S).

## Key master data

- **GL Account** (FS00) — Chart-of-accounts level (account number, name, type) + company-code level (currency, field status group, open item management).
- **Vendor Master** (XK01/FK01) — Shared general data + company code data (reconciliation account, payment terms).
- **Customer Master** (XD01/FD01) — Similar to vendor; links to AR reconciliation account.
- **Cost Center** (KS01) — Used in account assignment for cost allocation.

## Key transaction codes

| TC | Purpose |
|----|---------|
| FS00 | Maintain GL account |
| FB50 | Enter GL document (enjoy transaction) |
| FB01 | Post document (classic) |
| F-02 | Enter GL posting |
| FBL3N | GL account line item display |
| F110 | Automatic payment run |
| F-03 | Clear GL account |
| FAGLB03 | GL account balance display |

## Accounts Payable (AP) and Accounts Receivable (AR)

AP and AR are sub-ledgers of FI. They manage open items (unpaid invoices) and are reconciled to GL via **reconciliation accounts** defined in the vendor/customer master.

- **AP**: Invoice posting (FB60), payment run (F110), payment block, tolerance groups.
- **AR**: Invoice posting (FB70), dunning (F150), bank statement processing (FEBP).
`,
        },
        {
          slug: 'fi-postings',
          title: 'Posting Documents',
          content: `
Every financial transaction in SAP creates a **FI document** — an immutable, auditable record of the posting. Understanding document structure is essential for reporting and troubleshooting.

## Document structure

\`\`\`
FI Document
├── Header
│   ├── Document type (e.g., SA, KR, DR)
│   ├── Company code
│   ├── Posting date
│   ├── Document date
│   └── Reference / Header text
└── Line Items (min. 2)
    ├── Account type (GL, Vendor, Customer, Asset, Material)
    ├── Account number
    ├── Debit / Credit indicator
    ├── Amount in document currency
    └── Assignment, Text, Cost Center, Profit Center
\`\`\`

## Document types

Document type controls: number range, account types allowed, and whether the document is relevant for net payment terms.

| Type | Description |
|------|-------------|
| SA | GL account document |
| KR | Vendor invoice |
| KZ | Vendor payment |
| DR | Customer invoice |
| DZ | Customer payment |
| WA | Goods issue (from MM integration) |
| WE | Goods receipt (from MM integration) |
| RE | Invoice receipt (from MIRO) |

## Posting keys

Posting keys determine whether a line is a debit or credit and which fields are required:

| Key | Account Type | D/C |
|-----|-------------|-----|
| 40 | GL | Debit |
| 50 | GL | Credit |
| 31 | Vendor | Credit (invoice) |
| 25 | Vendor | Debit (payment) |
| 01 | Customer | Debit (invoice) |
| 15 | Customer | Credit (payment) |

## Manual GL posting (FB50)

FB50 is the modern "enjoy" transaction for manual GL entries. It provides a spreadsheet-like view where you enter account, amount, and text for each line. The system verifies the document is balanced before saving.

## Document splitting

In New GL, **document splitting** automatically assigns balance sheet items (like receivables and payables) to segments or profit centers based on P&L assignments in the same document, enabling segment-level financial statements.

## Period-end close

Key closing activities:
1. Post accruals and deferrals (FBS1)
2. Run depreciation (AFAB)
3. Reclassify receivables/payables (F.05)
4. Foreign currency valuation (FAGL_FC_VAL)
5. Balance carry-forward to new year (FAGLGVTR)
6. Close posting periods (OB52)
`,
        },
      ],
    },
    {
      id: 'co',
      title: 'Controlling (CO)',
      pages: [
        {
          slug: 'co-overview',
          title: 'CO Overview',
          content: `
Controlling (CO) is SAP's internal accounting module. While FI handles external financial reporting, CO focuses on internal cost management, profitability analysis, and management accounting.

## Organisational structure

| Level | Description |
|-------|-------------|
| **Controlling Area** | The highest CO organisational unit; can span multiple company codes |
| **Cost Center** | Organisational unit within a controlling area that incurs costs |
| **Profit Center** | Responsibility unit for revenue and costs (management reporting) |
| **Internal Order** | Temporary cost collector for a specific task or project |
| **WBS Element** | Hierarchical project element for project accounting |

One controlling area can contain multiple company codes (cross-company-code controlling), enabling consolidated internal reports.

## Cost elements

Cost elements are the CO equivalent of GL accounts for cost flows. They are linked 1:1 to expense/revenue GL accounts.

- **Primary cost elements** (category 1) — Direct costs from FI postings (e.g., salaries, material consumption).
- **Secondary cost elements** — Used only in CO for internal allocations, settlements, and activity prices (categories 21, 31, 41, 43).

## Cost centers (KS01)

Cost centers represent where costs are incurred (departments, production lines, administrative units). Costs are posted to cost centers from:
- FI postings (wages, utilities, depreciation)
- MM goods issues
- HR payroll

**Planning** (KP06): Budget or forecast values per cost element and period.
**Actual** vs **Plan** variance is the core of cost center controlling.

## Internal orders (KO01)

Internal orders collect costs for a specific event, project, or task — without the full structure of a WBS. At period end, costs are **settled** from the order to a cost center, WBS element, or profitability segment.

Order types: overhead orders (type 01), capital investment orders (type 10), accrual orders (type 30).

## Profitability Analysis (CO-PA)

CO-PA provides a profitability view by market segment (customer, product, region, sales channel). Two forms:
- **Account-based CO-PA** — Uses cost/revenue elements; reconciles with FI.
- **Costing-based CO-PA** — Uses value fields; faster but requires separate reconciliation.

Revenue and costs flow to CO-PA from SD billing and CO settlement.

## Key transaction codes

| TC | Purpose |
|----|---------|
| KS01 | Create cost center |
| KP06 | Cost center planning |
| KSB1 | Cost center line items |
| KO01 | Create internal order |
| KO88 | Settle internal order |
| S_ALR_87013611 | Cost center actual/plan/variance report |
| KE30 | CO-PA reporting |
`,
        },
      ],
    },
  ],
}

// ── Administration Book ───────────────────────────────────────────────────────

const ADMIN_BOOK: DocBook = {
  id: 'admin',
  title: 'Administration',
  icon: '🛡️',
  description: 'HANA, Application Server, transport, and data management',
  sections: [
    {
      id: 'hana',
      title: 'SAP HANA',
      pages: [
        {
          slug: 'hana-architecture',
          title: 'HANA Architecture',
          content: `
SAP HANA is an in-memory, column-oriented relational database and application platform. Understanding its architecture is essential for performance tuning and administration.

## Core architectural principles

### In-memory data storage

All active data resides in RAM. Disk is used only for persistence (log and data volumes) and near-line storage. This enables sub-second query response times that were impossible with traditional disk-based databases.

### Column store vs. row store

| Aspect | Column Store | Row Store |
|--------|-------------|-----------|
| Data layout | All values of a column stored together | All columns of a row stored together |
| Best for | Analytical queries (few columns, many rows) | Transactional processing (all columns, few rows) |
| Compression | Very high (similar values grouped) | Low |
| Default in HANA | Yes | Tables explicitly set as ROW |

Most HANA tables use the **column store**. SAP recommends keeping OLTP-heavy tables (like session tables and internal system tables) as row store.

## HANA services

A HANA system consists of multiple services running on one or more hosts:

| Service | Role |
|---------|------|
| **Index Server** | Main SQL engine; processes queries, manages column store |
| **Name Server** | Manages topology, landscape, and configuration in scale-out |
| **Statistics Server** | Collects performance metrics and alert data |
| **XS Engine** | Built-in application server for HANA XS (classic and advanced) |
| **Preprocessor** | Text mining and search capabilities |
| **Compile Server** | Compiles SQLScript procedures |

## Delta merge

Column store writes go first into a **delta store** (row-based, writable). Periodically, a **delta merge** compresses the delta into the main column store. This balances write performance (fast delta) against read performance (compressed main store).

The delta merge runs automatically but can be triggered manually:
\`\`\`sql
MERGE DELTA OF "SCHEMA"."TABLE_NAME"
\`\`\`

## Persistence layer

HANA persists data through:
- **Data Volumes** — Snapshots of the in-memory state written to disk
- **Log Volumes** — Write-ahead log (WAL) for transaction durability; replay on restart
- **Savepoints** — Periodic full consistency points to disk

On restart, HANA replays log entries since the last savepoint to recover to a consistent state.

## HANA scale-out

For very large data volumes, HANA supports **scale-out**: multiple hosts sharing data. The name server coordinates the topology. Data is partitioned across hosts, with the primary index server on one host acting as coordinator.
`,
        },
        {
          slug: 'hana-db-admin',
          title: 'Database Administration',
          content: `
HANA database administration covers user management, backup/recovery, and system configuration. The primary administration tools are **HANA Cockpit** (web-based, recommended) and **HANA Studio** (Eclipse plugin).

## HANA Cockpit

HANA Cockpit (accessed via browser at port 4302 or via SAP Fiori Launchpad) provides:
- Database overview and health status
- User and role management
- Backup scheduling and monitoring
- System configuration
- Performance analysis

## User and role management

\`\`\`sql
-- Create a user
CREATE USER john_doe PASSWORD "SecurePass1" NO FORCE_FIRST_PASSWORD_CHANGE;

-- Assign a role
GRANT MONITORING TO john_doe;

-- Create a custom role
CREATE ROLE Z_REPORTING_ROLE;
GRANT SELECT ON SCHEMA "_SYS_BIC" TO Z_REPORTING_ROLE WITH GRANT OPTION;
GRANT Z_REPORTING_ROLE TO john_doe;
\`\`\`

Key built-in roles:
- \`MONITORING\` — Read-only access to system views
- \`CONTENT_ADMIN\` — Manage development objects (procedures, views)
- \`BACKUP_OPERATOR\` — Trigger and monitor backups
- \`DATABASE_ADMIN\` — Full administrative access

## Backup and recovery

HANA supports three backup types:

| Type | Description | Use case |
|------|-------------|---------|
| **Full backup** | Complete data snapshot | Weekly / before upgrades |
| **Differential backup** | Changes since last full backup | Daily |
| **Incremental backup** | Changes since last backup of any type | Hourly |
| **Log backup** | WAL segments | Continuous; required for point-in-time recovery |

**Backup destinations**: File system, backint (third-party tools — NetBackup, Azure Backup, etc.).

\`\`\`sql
-- Trigger a full backup via SQL
BACKUP DATA USING FILE ('backup_prefix');

-- Check backup catalog
SELECT * FROM M_BACKUP_CATALOG ORDER BY SYS_START_TIME DESC;
\`\`\`

## System replication (HSR)

HANA System Replication continuously replicates data to a secondary HANA system for high availability and disaster recovery.

Replication modes:
- **SYNC** — Transaction commits only after secondary confirms. Zero data loss. Higher latency.
- **SYNCMEM** — Secondary stores in memory only. Lower latency but no disk durability on secondary.
- **ASYNC** — Primary does not wait for secondary. Minimal latency. Potential data loss on failover.

## Configuration (global.ini)

HANA configuration is stored in \`.ini\` files, managed through HANA Cockpit or SQL:
\`\`\`sql
ALTER SYSTEM ALTER CONFIGURATION ('global.ini', 'SYSTEM')
  SET ('memorymanager', 'global_allocation_limit') = '256000'
  WITH RECONFIGURE;
\`\`\`
`,
        },
        {
          slug: 'hana-monitoring',
          title: 'Monitoring & Performance',
          content: `
Monitoring HANA performance requires understanding the key system monitoring views (M_ views) and using the built-in analysis tools.

## Key monitoring views

All monitoring data is accessible via SQL in the \`_SYS_STATISTICS\` and \`SYS\` schemas:

\`\`\`sql
-- Memory usage per service
SELECT SERVICE_NAME, ROUND(USED_PHYSICAL_MEMORY/1024/1024/1024, 2) AS USED_GB
FROM M_SERVICE_MEMORY
ORDER BY USED_GB DESC;

-- Top CPU consumers
SELECT TOP 20 USER_NAME, APPLICATION_SOURCE,
       ROUND(CPU_TIME/1000000, 2) AS CPU_SEC,
       STATEMENT_STRING
FROM M_SQL_PLAN_CACHE
ORDER BY CPU_TIME DESC;

-- Active sessions
SELECT SESSION_ID, USER_NAME, APPLICATION_NAME,
       CLIENT_HOST, SECONDS_BETWEEN(START_TIME, NOW()) AS DURATION_SEC
FROM M_CONNECTIONS
WHERE CONNECTION_STATUS = 'RUNNING';
\`\`\`

## Expensive statement trace

The expensive statement trace captures SQL statements that exceed a configured threshold:
\`\`\`sql
-- Enable trace (threshold 1 second = 1,000,000 microseconds)
ALTER SYSTEM ALTER CONFIGURATION ('indexserver.ini', 'SYSTEM')
  SET ('expensive_statement', 'enable') = 'true',
      ('expensive_statement', 'threshold_duration') = '1000000'
  WITH RECONFIGURE;

-- View results
SELECT TOP 50 START_TIME, DURATION_MICROSEC, ERROR_CODE,
       LEFT(STATEMENT_STRING, 200) AS STMT
FROM M_EXPENSIVE_STATEMENTS
ORDER BY DURATION_MICROSEC DESC;
\`\`\`

## Alert framework

HANA's built-in alert framework continuously checks ~100 system metrics (memory usage, delta merge frequency, backup age, etc.). Alerts are visible in HANA Cockpit and can be forwarded to SAP Solution Manager or third-party monitoring tools via email or SNMP.

\`\`\`sql
-- View current active alerts
SELECT ALERT_ID, ALERT_RATING, ALERT_DESCRIPTION
FROM _SYS_STATISTICS.STATISTICS_CURRENT_ALERTS
WHERE ALERT_RATING > 2   -- 0=OK, 1=Info, 2=Low, 3=Medium, 4=High, 5=Error
ORDER BY ALERT_RATING DESC;
\`\`\`

## Plan visualization

The **SQL Plan Cache** and **Explain Plan** help diagnose slow queries:
\`\`\`sql
-- Get the execution plan for a query
EXPLAIN PLAN FOR
  SELECT * FROM SFLIGHT WHERE CARRID = 'LH';

-- Read the plan
SELECT * FROM EXPLAIN_PLAN_TABLE
ORDER BY OPERATOR_ID;
\`\`\`

In HANA Cockpit, the **Plan Visualizer** renders the execution plan graphically with operator costs.

## Memory management

Key parameters in \`global.ini → memorymanager\`:
- \`global_allocation_limit\` — Hard cap on total HANA memory (MB); set to ~90% of RAM
- \`max_memory_allocation_list\` — Per-service memory limits

Monitor memory pressure with: \`M_MEMORY_OBJECT_DISPOSITIONS\`, \`M_HEAP_MEMORY\`.
`,
        },
      ],
    },
    {
      id: 'as-abap',
      title: 'Application Server (AS ABAP)',
      pages: [
        {
          slug: 'as-architecture',
          title: 'Server Architecture',
          content: `
The SAP Application Server ABAP (AS ABAP) is the runtime environment for all ABAP programs. Understanding its architecture is fundamental for performance analysis and system administration.

## Process types

AS ABAP is a multi-process server. Each process type has a fixed number of instances, configured in the instance profile.

| Process Type | Abbr | Purpose |
|-------------|------|---------|
| **Dialog** | DIA | Process interactive user requests (logon, screen steps) |
| **Background** | BTC | Execute batch jobs; no user interaction |
| **Update** | UPD / UPD2 | Write asynchronous database updates (V1 and V2 updates) |
| **Enqueue** | ENQ | Manage logical locks (SAP lock table) |
| **Spool** | SPO | Generate print output and manage spool requests |
| **Message Server** | MS | Coordinates load balancing across instances |
| **Gateway** | GW | RFC and external communication |
| **ICM** | ICM | HTTP/HTTPS/WebSocket — handles web-based requests |

## Dispatcher

The **dispatcher** is the traffic controller for an instance. It receives requests (from SAP GUI, ICM, or RFC) and assigns them to an available work process of the correct type. Work processes are not dedicated to users — they are shared via context switching (the user's session context is rolled in/out).

Monitor work processes: Transaction **SM50** (current instance) or **SM66** (all instances).

## Memory management

AS ABAP uses several memory areas:

| Area | Description |
|------|-------------|
| **Roll Area** | User context (call stack, program state) — rolled in/out per request |
| **Extended Memory (EM)** | Shared memory for user contexts (em/initial_size_MB) |
| **Heap Memory** | Private per work process; used when EM is exhausted |
| **Shared Memory** | Global data, program buffers, table buffers |
| **Paging Area** | Overflow area for large internal tables |

Key profile parameters:
- \`abap/heap_area_dia\` — Max heap per dialog work process
- \`em/initial_size_MB\` — Extended memory pool size
- \`ztta/roll_area\` — Roll area per user session

## Instance and system profiles

Configuration is stored in three profiles:
1. **DEFAULT.PFL** — System-wide defaults
2. **Instance profile** (\`SID_DVEBMGS00_hostname\`) — Instance-specific settings
3. **START profile** — Controls process startup order

View/edit profiles: Transaction **RZ10**. Changes take effect after instance restart (most parameters) or immediately (a few dynamic parameters via RZ11).

## ICM (Internet Communication Manager)

The ICM handles all web-based traffic. It is the entry point for:
- SAP Fiori Launchpad (HTTPS)
- OData services
- Web Dynpro applications
- RFC over HTTP

Monitor ICM: Transaction **SMICM**. Key settings: \`icm/max_conn\`, \`icm/server_port_*\`.
`,
        },
        {
          slug: 'as-transport',
          title: 'Transport Management',
          content: `
The Transport Management System (TMS) controls how development objects and customising are moved through the SAP landscape.

## Transport landscape

A typical three-system landscape:

\`\`\`
DEV (Development)
     ↓  [export]
QAS (Quality Assurance / Test)
     ↓  [import]
PRD (Production)
\`\`\`

Each system has a **System ID (SID)** and a **client** number. Transports move between systems, not clients (though client copies exist for client-level data).

## Transport types

| Type | Description |
|------|-------------|
| **Workbench** | Repository objects (programs, classes, includes, data elements, tables) |
| **Customising** | Client-specific Customising (SPRO settings) |
| **Transport of Copies** | One-off copy without releasing the original task |
| **Relocation** | Move objects between packages |

## Transport workflow

1. Developer makes a change → automatically assigned to a **change request**
2. Change request contains **tasks** (one per developer)
3. Developer **releases** their task when done
4. Owner **releases** the change request → export to transport directory (\`/usr/sap/trans/\`)
5. Basis imports the request into QAS (\`STMS → Import queue\`)
6. After approval, import into PRD

## Key transactions

| TC | Purpose |
|----|---------|
| SE01 | Create / display transport requests |
| SE09 | Workbench organiser |
| SE10 | Customising organiser |
| STMS | Transport Management System (import queue, routes) |

## Transport routes (STMS)

Transport routes define which systems are in scope and in what order. Configured in \`STMS → Overview → Transport Routes\`. Each **consolidation route** leads from the integration system (DEV) through quality to production.

## Critical considerations

- **Import order matters** — Transports must be imported in the order they were released to avoid dependency conflicts.
- **Downtime window** — Production imports should be scheduled in maintenance windows for critical objects.
- **Emergency transports** — Hotfix changes can be transported directly DEV→PRD but must be backtransported to DEV immediately after.
- **TMS Alert Monitor** (/SCMTMS/ALERT) — Review failed imports and their logs.

## Common issues

- **Tp return code 8** — Warning; import was partially successful. Check SLOG.
- **Tp return code 12** — Import failed. Check SE01 → transport log.
- **Locked objects** — Object already in another request; use SE03 to search for owners.
`,
        },
        {
          slug: 'as-background',
          title: 'Background Processing',
          content: `
Background jobs run ABAP programs or external commands without user interaction. They are the standard mechanism for scheduled reporting, data processing, and period-end runs.

## Job classes

Job class determines priority in the batch work-process queue:

| Class | Priority | Typical use |
|-------|----------|-------------|
| **A** | Highest | Time-critical period-end jobs (payment runs, MRP) |
| **B** | Normal | Standard batch jobs |
| **C** | Lowest | Low-priority cleanup, archiving |

Class A jobs are assigned a dedicated background work process (if configured via \`rdisp/btcmax_a\`).

## Creating a job (SM36)

1. **SM36 → Define Job**
2. Enter: Job Name, Class, Target Server (or leave for automatic)
3. **Steps** — Add a step: ABAP program (with variant) or external command
4. **Start condition**:
   - Immediate
   - Date/time (one-time or periodic: hourly, daily, weekly, monthly)
   - After job (chain)
   - After event (triggered by program raising \`BP_EVENT_RAISE\`)
5. **Save**

## Monitoring jobs (SM37)

SM37 allows filtering jobs by name, user, status, and date range.

Job status lifecycle:
\`\`\`
Scheduled → Released → Ready → Active → Finished
                                       → Cancelled
                                       → Aborted
\`\`\`

**Finished with errors** (RC > 0): check the job log (select job → Job Log) for the ABAP dump or error message.

## Periodic jobs

For periodic jobs, the next execution is scheduled automatically after the previous one finishes. To prevent overlapping runs, use a semaphore (SEPH) or check for running instances in the program.

## Event-driven jobs

\`\`\`abap
" Trigger an event from ABAP to start waiting jobs
CALL FUNCTION 'BP_EVENT_RAISE'
  EXPORTING
    eventid  = 'Z_DATA_LOADED'
    eventparm = 'PLANT_1000'.
\`\`\`

The job is defined in SM36 with start condition "After event: Z_DATA_LOADED".

## Job chains

A job chain links jobs sequentially. Configure in SM36 by setting the start condition of job B to "After job A". This ensures ordering without polling.

## Background processing configuration

Key profile parameters:
- \`rdisp/btctime\` — Interval (seconds) the dispatcher checks for ready jobs (default 60)
- \`rdisp/btcmax_a\` — Max class-A jobs running simultaneously
- \`rdisp/btcmax_b\` — Max total background jobs

Increase \`rdisp/btctime\` for more responsive scheduling, but don't set below 10 seconds.

## SM37 key shortcuts

- **Job Overview → Repeat scheduling** — Reschedule a finished job with same parameters
- **Job Log** — Full program output including WRITE statements
- **Step list** — View which programs ran in each step with return codes
`,
        },
      ],
    },
    {
      id: 'data-management',
      title: 'Data Management',
      pages: [
        {
          slug: 'data-aging',
          title: 'Data Aging',
          content: `
Data Aging is SAP's approach to partitioning business data within the database into "hot" (current) and "cold" (historical) data, enabling warm/cool storage tiers in HANA.

## Concept

As databases grow, query performance degrades because the HANA optimizer must scan all partitions. Data Aging moves seldom-accessed, aged data to a **cold partition** — still in HANA, but stored in the **Dynamic Tiering** or **Native Storage Extension (NSE)** layer rather than hot in-memory storage.

Benefits:
- Reduces main memory consumption
- Improves query performance for current-data queries (cold data excluded by default)
- Data remains accessible (queries explicitly requesting historical data include cold partitions)
- No separate archive system required for warm storage

## Residence rules

A **residence rule** defines when a record becomes "aged" — eligible to move from hot to cold. Rules are configured per application object and typically reference:
- Document creation date or posting date
- Fiscal year / period
- Configurable residence period (e.g., 2 years)

In S/4HANA, standard residence rules are delivered for:
- FI documents (ACDOCA)
- CO line items
- MM documents (MATDOC)
- Logistics execution documents

## Configuration path

\`\`\`
SPRO → SAP NetWeaver → Application Server → ABAP Technology
  → Data Aging → Residence Rules → Define Residence Rules
\`\`\`

Or use the Data Aging Cockpit: Transaction **DAGC**.

## Data Aging process

1. **Classify** — Background job classifies records as hot or cold based on residence rules
2. **Move** — HANA internally moves cold records to the cold partition (or NSE)
3. **Access** — Normal queries see only hot data; reports needing historical data use the \`PARTITION SWITCH\` hint or specific reporting transactions

## Native Storage Extension (NSE)

NSE is HANA's built-in warm tier. Cold partition data is stored on disk (SSD) and loaded into HANA's buffer cache on demand — much cheaper than main memory but with higher latency than hot data.

NSE does not require additional software licenses and is the recommended approach for S/4HANA 2020+.

## Monitoring

\`\`\`sql
-- View partition sizes
SELECT TABLE_NAME, PARTITION_ID,
       ROUND(USED_FIXED_PART_SIZE/1024/1024, 0) AS HOT_MB,
       PARTITION_SPEC
FROM M_CS_PARTITIONS
WHERE SCHEMA_NAME = 'SAPHANADB'
ORDER BY HOT_MB DESC;
\`\`\`

Transaction **DAGM** provides a data aging management overview including classification run results.
`,
        },
        {
          slug: 'data-archiving',
          title: 'Data Archiving',
          content: `
Data Archiving removes data from the database and stores it in archive files on a file system or content server. Unlike Data Aging, archived data is no longer in the database — it must be loaded back for access.

## Archive Development Kit (ADK)

The ADK is the ABAP framework underlying all SAP archiving. It provides:
- Standardised write and delete programs
- Archive file management
- Compression and encryption of archive files
- Integration with SAP ILM (Information Lifecycle Management)

## Archiving objects

An **archiving object** defines what data can be archived together. SAP delivers standard objects for all modules:

| Object | Description |
|--------|-------------|
| FI_DOCUMNT | FI documents |
| MM_MATBEL | Material documents |
| SD_VBRK | Billing documents |
| CO_COSTCTR | Cost center line items |
| PP_ORDER | Production orders |
| BC_SBAL | Application logs |

Custom archiving objects can be developed using transaction AOBJ.

## Archiving process (SARA)

Transaction **SARA** is the central archiving workbench.

Standard archiving lifecycle:
\`\`\`
1. Preprocessing (if applicable)
       ↓
2. Write phase — selects and writes data to archive files
       ↓
3. Delete phase — removes archived data from database
       ↓
4. Postprocessing (indexes, storage system transfer)
\`\`\`

The **write** and **delete** phases are separate to allow verification of the archive file before the data is deleted from the database.

## Archive Information System (AS)

The AS (transaction SARI / AS) indexes archive files so that individual documents can be retrieved without reading the entire archive. Indexes are stored in the database and maintained by the archiving object's info structure.

Without an AS index, finding a specific document in an archive requires a sequential scan of all archive files for that object — potentially slow.

## ILM (Information Lifecycle Management)

SAP ILM extends archiving with retention management for legal and regulatory compliance:
- **Retention rules** based on legal obligations (e.g., "FI documents must be kept 10 years")
- **Audit area** for read-only access to archived data in the database (Audit Information System — AIS)
- **Destruction** — Controlled deletion of data after the retention period expires

ILM is configured via transaction ILM_CUST and requires the ILM-enabled storage connector.

## Best practices

- Always run archiving in a test system first with a small selection
- Verify archive files can be read back (use SARA → Read program) before running delete
- Schedule archiving during off-peak hours — write phase is read-heavy, delete phase impacts DB
- Monitor tablespace usage before and after archiving to confirm space reclaim
`,
        },
        {
          slug: 'data-caching',
          title: 'Data Caching & Buffers',
          content: `
SAP uses multiple layers of caching to reduce database load and improve response times. Understanding these buffers is essential for performance tuning.

## AS ABAP buffer types

The ABAP application server maintains several in-memory caches for frequently read data:

| Buffer | Description | Profile parameter |
|--------|-------------|------------------|
| **Nametab buffer** | ABAP Dictionary: table/structure definitions | \`zcsa/table_buffer_area\` |
| **Generic key buffer** | Partial table contents (generic key = first N fields) | Configured per table via SE13 |
| **Single record buffer** | Full table buffering (small, stable config tables) | Configured per table via SE13 |
| **Program buffer** | Compiled ABAP byte-code | \`abap/buffersize\` |
| **CUA buffer** | Menu/toolbar definitions for transactions | \`rsdb/cua/buffersize\` |
| **OTR buffer** | OTR text objects | \`zcsa/system_language_vector\` |
| **Paging buffer** | Overflow for large internal tables / batch input | \`abap/pg_swapbuf_area\` |

## Monitoring buffers (ST02)

Transaction **ST02** ("Tune Summary") shows all buffer statistics:
- **Current size** vs. configured size
- **Swap rate** — How often data is evicted. High swap indicates undersized buffer.
- **Quality %** — Hit rate. Target: >97% for nametab, >90% for others.

High swap rates require increasing the relevant parameter and restarting the instance.

## Table buffering

Tables can be configured for buffering in transaction **SE13** (Technical Settings):
- **Not buffered** — Every read goes to the database (correct for frequently-changed data)
- **Fully buffered** — Entire table loaded into buffer on first access
- **Partially buffered** (generic key) — Only rows matching the first N key fields are buffered

Buffered tables improve read performance dramatically but:
- Changes in one application server are not immediately visible on others (buffer invalidation via \`rdisp/bufreftime\` or shared memory synchronisation)
- Never buffer frequently-changed tables (causes stale data and high invalidation overhead)

## HANA row store caches

HANA maintains several in-memory caches for the row store:

\`\`\`sql
-- View row store cache statistics
SELECT CATEGORY, ROUND(USED_FIXED_PART_SIZE/1024/1024, 0) AS USED_MB,
       HIT_RATIO
FROM M_RS_MEMORY;
\`\`\`

## SAP Shared Objects (Application-Level Cache)

For application-specific caching, ABAP offers **Shared Objects** (class \`CL_SHM_AREA\`). An object area is shared across all work processes on the same instance and persists between requests — ideal for expensive-to-load reference data (configuration tables, classification hierarchies).

\`\`\`abap
" Read from shared memory area
DATA lo_root TYPE REF TO zcl_shm_config_root.
DATA lo_area TYPE REF TO zcl_shm_config.

lo_area = zcl_shm_config=>attach_for_read( ).
lo_root = lo_area->get_root( ).
" ... use lo_root data ...
lo_area->detach( ).
\`\`\`

Shared object areas are versioned — a writer locks the area, updates, and releases a new version without blocking readers.

## HANA in-memory query result cache

For read-heavy, rarely-changing analytical queries, HANA's **Result Cache** stores query results:
\`\`\`sql
-- Enable result cache for a specific view
ALTER VIEW "SCHEMA"."MY_VIEW"
  ADD CACHE RETENTION 60;   -- cache for 60 minutes
\`\`\`

Monitor cache usage in \`M_RESULT_CACHE_STATISTICS\`.
`,
        },
      ],
    },
  ],
}

// ── Exports ───────────────────────────────────────────────────────────────────

export const BOOKS: DocBook[] = [DEVELOPER_BOOK, FUNCTIONAL_BOOK, ADMIN_BOOK]

export const DOCS: DocSection[] = BOOKS.flatMap((b) => b.sections)

// ── Helpers ────────────────────────────────────────────────────────────────

export function allPages(): DocPage[] {
  return DOCS.flatMap((s) => s.pages)
}

export function findPage(slug: string): DocPage | undefined {
  return allPages().find((p) => p.slug === slug)
}

export function findSection(slug: string): DocSection | undefined {
  return DOCS.find((s) => s.pages.some((p) => p.slug === slug))
}

export function findBook(slug: string): DocBook | undefined {
  return BOOKS.find((b) => b.sections.some((s) => s.pages.some((p) => p.slug === slug)))
}

export function bookOf(slug: string): string {
  return findBook(slug)?.id ?? BOOKS[0].id
}

export function firstPage(): DocPage {
  return DOCS[0].pages[0]
}

export function adjacentPages(slug: string): { prev?: DocPage; next?: DocPage } {
  const pages = allPages()
  const idx = pages.findIndex((p) => p.slug === slug)
  return {
    prev: idx > 0 ? pages[idx - 1] : undefined,
    next: idx < pages.length - 1 ? pages[idx + 1] : undefined,
  }
}
