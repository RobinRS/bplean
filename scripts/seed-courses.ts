import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

const sqlite = new Database("./data/academy.db");
const db = drizzle(sqlite, { schema });

// Get admin user as author
const admin = db
  .select()
  .from(schema.users)
  .where(eq(schema.users.role, "admin"))
  .get();

if (!admin) {
  console.error("No admin found — run bun db:seed first.");
  process.exit(1);
}

const authorId = admin.id;

// ── Course 1: ABAP Basics ─────────────────────────────────────────────────────

const existing = db
  .select()
  .from(schema.courses)
  .where(eq(schema.courses.slug, "abap-basics"))
  .get();

if (existing) {
  console.log("Sample courses already seeded.");
  sqlite.close();
  process.exit(0);
}

const course1Id = randomUUID();
db.insert(schema.courses)
  .values({
    id: course1Id,
    slug: "abap-basics",
    title: "ABAP Basics",
    description:
      "A comprehensive introduction to the ABAP programming language. You will learn data types, variables, control flow, internal tables, and how to read from the SAP database using SELECT statements.",
    excerpt:
      "Master the fundamentals — data types, internal tables, SELECT statements, and control flow.",
    level: "beginner",
    moduleId: "abap-basics",
    authorId,
    published: true,
  })
  .run();

const basicsLessons = [
  {
    slug: "what-is-abap",
    title: "What is ABAP?",
    order: 0,
    type: "text" as const,
    contentMdx: `# What is ABAP?

**ABAP** (Advanced Business Application Programming) is the primary programming language used to develop applications on the SAP platform. Created by SAP SE in the 1980s, it has evolved significantly and today supports modern OOP patterns, HANA-native development, and cloud-ready RAP programming models.

## Key characteristics

- **Proprietary** — runs exclusively on SAP NetWeaver / ABAP Platform
- **Interpreted + compiled** — ABAP source is compiled to bytecode at activation time
- **Strongly typed** — all variables must be declared with explicit types
- **Database-centric** — tightly integrated with the underlying relational database (traditionally Oracle/MSSQL, now predominantly SAP HANA)

## Where is ABAP used?

| Context | Examples |
|---|---|
| Business logic | Pricing routines, MRP runs, dunning programs |
| Reports | ALV reports, classical SAP reports |
| Enhancements | BAdIs, user exits, implicit enhancements |
| Integrations | BAPIs, IDocs, RFCs |
| Modern apps | Fiori apps backed by OData/RAP services |

## Your first ABAP program

\`\`\`abap
REPORT z_hello_world.

WRITE 'Hello, ABAP World!'.
\`\`\`

In the next lesson we will set up our learning environment and explore the basic building blocks of an ABAP program.
`,
  },
  {
    slug: "data-types-and-variables",
    title: "Data Types and Variables",
    order: 1,
    type: "text" as const,
    contentMdx: `# Data Types and Variables

ABAP is a **strongly typed** language. Every variable must be declared before use, and its type determines what values it can hold and what operations are valid.

## Elementary types

| Type | Keyword | Description | Example |
|---|---|---|---|
| Integer | \`i\` | 32-bit signed integer | \`DATA lv_count TYPE i.\` |
| String | \`string\` | Variable-length unicode string | \`DATA lv_name TYPE string.\` |
| Character | \`c\` | Fixed-length character field | \`DATA lv_flag TYPE c LENGTH 1.\` |
| Packed decimal | \`p\` | Fixed-point number | \`DATA lv_amount TYPE p DECIMALS 2.\` |
| Float | \`f\` | Floating point | \`DATA lv_rate TYPE f.\` |
| Date | \`d\` | Date in YYYYMMDD format | \`DATA lv_date TYPE d.\` |
| Time | \`t\` | Time in HHMMSS format | \`DATA lv_time TYPE t.\` |

## Declaring variables

\`\`\`abap
DATA lv_name   TYPE string.
DATA lv_age    TYPE i.
DATA lv_amount TYPE p DECIMALS 2.
DATA lv_flag   TYPE abap_bool.  " SAP type alias for c length 1
\`\`\`

## Inline declarations (ABAP 7.40+)

Modern ABAP supports inline variable declarations with \`DATA(...)\`:

\`\`\`abap
" Old style
DATA lv_result TYPE i.
lv_result = 42.

" New style — type is inferred from the right-hand side
DATA(lv_result) = 42.
DATA(lv_name)   = |Hello, world!|.
\`\`\`

## String templates

ABAP uses pipe characters for string templates (similar to template literals in JavaScript):

\`\`\`abap
DATA(lv_first) = 'John'.
DATA(lv_last)  = 'Doe'.
DATA(lv_full)  = |{ lv_first } { lv_last }|.
" lv_full = 'John Doe'
\`\`\`

## Constants

\`\`\`abap
CONSTANTS c_max_retries TYPE i VALUE 3.
CONSTANTS c_company     TYPE string VALUE 'ACME Corp'.
\`\`\`

In the next lesson we will look at control flow structures.
`,
  },
  {
    slug: "control-flow",
    title: "Control Flow",
    order: 2,
    type: "text" as const,
    contentMdx: `# Control Flow

ABAP provides the familiar set of control flow constructs: conditionals, loops, and jumps.

## IF / ELSEIF / ELSE

\`\`\`abap
DATA(lv_score) = 75.

IF lv_score >= 90.
  WRITE 'Excellent'.
ELSEIF lv_score >= 60.
  WRITE 'Pass'.
ELSE.
  WRITE 'Fail'.
ENDIF.
\`\`\`

## CASE

\`\`\`abap
DATA(lv_day) = 'MON'.

CASE lv_day.
  WHEN 'MON' OR 'TUE' OR 'WED' OR 'THU' OR 'FRI'.
    WRITE 'Weekday'.
  WHEN 'SAT' OR 'SUN'.
    WRITE 'Weekend'.
  WHEN OTHERS.
    WRITE 'Unknown'.
ENDCASE.
\`\`\`

## WHILE loop

\`\`\`abap
DATA lv_i TYPE i VALUE 1.

WHILE lv_i <= 5.
  WRITE / lv_i.
  lv_i = lv_i + 1.
ENDWHILE.
\`\`\`

## DO loop

\`\`\`abap
DO 5 TIMES.
  WRITE / sy-index.  " sy-index = current iteration (1..5)
ENDDO.
\`\`\`

## System variables

ABAP exposes runtime state through the **system field structure** \`sy\` (also \`syst\`):

| Field | Meaning |
|---|---|
| \`sy-subrc\` | Return code of last operation (0 = success) |
| \`sy-index\` | Current loop index |
| \`sy-tabix\` | Current internal table row index |
| \`sy-uname\` | Logged-in user name |
| \`sy-datum\` | Current date |
| \`sy-uzeit\` | Current time |

\`\`\`abap
SELECT SINGLE * FROM t001 INTO @DATA(ls_company) WHERE bukrs = '1000'.
IF sy-subrc = 0.
  WRITE ls_company-butxt.
ELSE.
  WRITE 'Company not found'.
ENDIF.
\`\`\`
`,
  },
  {
    slug: "internal-tables",
    title: "Internal Tables",
    order: 3,
    type: "text" as const,
    contentMdx: `# Internal Tables

Internal tables are ABAP's most powerful data structure — an in-memory table that can hold multiple rows of a structured type. They are central to nearly every ABAP program.

## Defining a structure and table type

\`\`\`abap
" Define a structure (row type)
TYPES: BEGIN OF ty_employee,
         empid   TYPE i,
         name    TYPE string,
         dept    TYPE string,
         salary  TYPE p DECIMALS 2,
       END OF ty_employee.

" Define an internal table type
TYPES tt_employees TYPE TABLE OF ty_employee WITH EMPTY KEY.

" Declare an instance
DATA lt_employees TYPE tt_employees.
DATA ls_employee  TYPE ty_employee.   " work area (single row)
\`\`\`

## Inline declaration

\`\`\`abap
DATA lt_names TYPE TABLE OF string WITH EMPTY KEY.
\`\`\`

## APPEND

\`\`\`abap
ls_employee = VALUE ty_employee( empid = 1 name = 'Alice' dept = 'FI' salary = '5000.00' ).
APPEND ls_employee TO lt_employees.
\`\`\`

## VALUE constructor (ABAP 7.40+)

\`\`\`abap
lt_employees = VALUE tt_employees(
  ( empid = 1 name = 'Alice' dept = 'FI'   salary = '5000.00' )
  ( empid = 2 name = 'Bob'   dept = 'MM'   salary = '4500.00' )
  ( empid = 3 name = 'Carol' dept = 'SD'   salary = '5200.00' )
).
\`\`\`

## LOOP AT

\`\`\`abap
LOOP AT lt_employees INTO ls_employee.
  WRITE: / ls_employee-name, ls_employee-dept.
ENDLOOP.

" Modern style with field symbol
LOOP AT lt_employees ASSIGNING FIELD-SYMBOL(<ls_emp>).
  <ls_emp>-salary = <ls_emp>-salary * '1.05'.  " 5% raise (in-place!)
ENDLOOP.
\`\`\`

## READ TABLE

\`\`\`abap
READ TABLE lt_employees INTO ls_employee WITH KEY empid = 2.
IF sy-subrc = 0.
  WRITE ls_employee-name.
ENDIF.
\`\`\`

## SORT

\`\`\`abap
SORT lt_employees BY salary DESCENDING.
\`\`\`

## DELETE

\`\`\`abap
DELETE lt_employees WHERE dept = 'MM'.
\`\`\`
`,
  },
  {
    slug: "select-statements",
    title: "SELECT Statements",
    order: 4,
    type: "text" as const,
    contentMdx: `# SELECT Statements

ABAP's \`SELECT\` statement reads data directly from the database into variables or internal tables. It is tightly integrated with the ABAP runtime — no separate SQL driver required.

## SELECT SINGLE

Reads **one row**. Sets \`sy-subrc = 0\` on success.

\`\`\`abap
SELECT SINGLE bukrs, butxt
  FROM t001
  INTO @DATA(ls_company)
  WHERE bukrs = '1000'.

IF sy-subrc = 0.
  WRITE ls_company-butxt.
ENDIF.
\`\`\`

## SELECT INTO TABLE

Reads **multiple rows** into an internal table.

\`\`\`abap
SELECT matnr, maktx
  FROM makt
  INTO TABLE @DATA(lt_materials)
  WHERE spras = @sy-langu
    AND maktx LIKE '%PUMP%'.

LOOP AT lt_materials INTO DATA(ls_mat).
  WRITE: / ls_mat-matnr, ls_mat-maktx.
ENDLOOP.
\`\`\`

## Host variables

Prefix ABAP variables with \`@\` when using them inside SQL:

\`\`\`abap
DATA lv_plant TYPE werks_d VALUE '1000'.

SELECT matnr, werks, labst
  FROM mard
  INTO TABLE @DATA(lt_stock)
  WHERE werks = @lv_plant.
\`\`\`

## JOINs

\`\`\`abap
SELECT a~vbeln, a~posnr, b~matnr, b~arktx
  FROM vbap AS a
  INNER JOIN makt AS b ON b~matnr = a~matnr
                      AND b~spras = @sy-langu
  INTO TABLE @DATA(lt_items)
  WHERE a~vbeln = '0000012345'.
\`\`\`

## Aggregations

\`\`\`abap
SELECT werks, SUM( labst ) AS total_stock
  FROM mard
  INTO TABLE @DATA(lt_summary)
  GROUP BY werks
  ORDER BY total_stock DESCENDING.
\`\`\`

## Performance tips

- Always use \`WHERE\` clauses — full table scans on large SAP tables are expensive
- Select only needed fields (\`SELECT field1, field2\` not \`SELECT *\`)
- Use \`UP TO n ROWS\` to limit result set size
- Prefer \`SELECT ... INTO TABLE\` over looping with \`SELECT ... ENDSELECT\`
`,
  },
];

for (const lesson of basicsLessons) {
  const lessonId = randomUUID();
  db.insert(schema.lessons)
    .values({
      id: lessonId,
      courseId: course1Id,
      ...lesson,
      published: true,
    })
    .run();
}

// ── Course 2: ABAP OOP ────────────────────────────────────────────────────────

const course2Id = randomUUID();
db.insert(schema.courses)
  .values({
    id: course2Id,
    slug: "abap-oop",
    title: "ABAP Object-Oriented Programming",
    description:
      "Learn how to write modern ABAP using object-oriented programming concepts. Covers classes, interfaces, inheritance, design patterns (Factory, Observer, Singleton), and best practices for clean ABAP code.",
    excerpt:
      "Classes, interfaces, inheritance, and design patterns — write clean, testable ABAP.",
    level: "intermediate",
    moduleId: "abap-oop",
    authorId,
    published: true,
  })
  .run();

const oopLessons = [
  {
    slug: "classes-and-objects",
    title: "Classes and Objects",
    order: 0,
    type: "text" as const,
    contentMdx: `# Classes and Objects

ABAP has supported object-oriented programming since release 4.6. ABAP Objects introduces \`CLASS\`, \`INTERFACE\`, and all the familiar OOP concepts.

## Defining a class

\`\`\`abap
CLASS lcl_greeter DEFINITION.
  PUBLIC SECTION.
    METHODS: constructor IMPORTING iv_name TYPE string,
             greet       RETURNING VALUE(rv_msg) TYPE string.
  PRIVATE SECTION.
    DATA mv_name TYPE string.
ENDCLASS.

CLASS lcl_greeter IMPLEMENTATION.
  METHOD constructor.
    mv_name = iv_name.
  ENDMETHOD.

  METHOD greet.
    rv_msg = |Hello, { mv_name }!|.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Instantiating objects

\`\`\`abap
DATA(lo_greeter) = NEW lcl_greeter( 'Alice' ).
DATA(lv_msg)     = lo_greeter->greet( ).
WRITE lv_msg.  " Hello, Alice!
\`\`\`

## Visibility sections

| Section | Access |
|---|---|
| \`PUBLIC\` | Any caller |
| \`PROTECTED\` | Class itself + subclasses |
| \`PRIVATE\` | Class itself only |

## Class attributes (static members)

\`\`\`abap
CLASS lcl_counter DEFINITION.
  PUBLIC SECTION.
    CLASS-DATA: cv_total TYPE i READ-ONLY.
    METHODS increment.
ENDCLASS.

CLASS lcl_counter IMPLEMENTATION.
  METHOD increment.
    cv_total = cv_total + 1.
  ENDMETHOD.
ENDCLASS.
\`\`\`

Accessed via \`lcl_counter=>cv_total\` (double arrow for static, single arrow for instance).
`,
  },
  {
    slug: "interfaces",
    title: "Interfaces",
    order: 1,
    type: "text" as const,
    contentMdx: `# Interfaces

Interfaces in ABAP define a **contract** — a set of methods that implementing classes must provide. They enable polymorphism and loose coupling.

## Defining an interface

\`\`\`abap
INTERFACE lif_shape.
  METHODS: area      RETURNING VALUE(rv_area)      TYPE f,
           perimeter RETURNING VALUE(rv_perimeter) TYPE f,
           describe  RETURNING VALUE(rv_text)      TYPE string.
ENDINTERFACE.
\`\`\`

## Implementing an interface

\`\`\`abap
CLASS lcl_circle DEFINITION.
  PUBLIC SECTION.
    INTERFACES lif_shape.
    METHODS constructor IMPORTING iv_radius TYPE f.
  PRIVATE SECTION.
    DATA mv_radius TYPE f.
ENDCLASS.

CLASS lcl_circle IMPLEMENTATION.
  METHOD constructor.
    mv_radius = iv_radius.
  ENDMETHOD.

  METHOD lif_shape~area.
    rv_area = '3.14159' * mv_radius * mv_radius.
  ENDMETHOD.

  METHOD lif_shape~perimeter.
    rv_perimeter = '6.28318' * mv_radius.
  ENDMETHOD.

  METHOD lif_shape~describe.
    rv_text = |Circle with radius { mv_radius }|.
  ENDMETHOD.
ENDCLASS.
\`\`\`

## Polymorphism via interface reference

\`\`\`abap
DATA lt_shapes TYPE TABLE OF REF TO lif_shape WITH EMPTY KEY.

APPEND NEW lcl_circle( '5.0' ) TO lt_shapes.
APPEND NEW lcl_rectangle( '4.0' '6.0' ) TO lt_shapes.

LOOP AT lt_shapes INTO DATA(lo_shape).
  WRITE: / lo_shape->describe( ), 'Area:', lo_shape->area( ).
ENDLOOP.
\`\`\`
`,
  },
];

for (const lesson of oopLessons) {
  const lessonId = randomUUID();
  db.insert(schema.lessons)
    .values({
      id: lessonId,
      courseId: course2Id,
      ...lesson,
      published: true,
    })
    .run();
}

console.log("Sample courses seeded:");
console.log("  - ABAP Basics (5 lessons)");
console.log("  - ABAP OOP (2 lessons)");
sqlite.close();
