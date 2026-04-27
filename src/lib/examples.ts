export type ExampleCategory =
  | "basics"
  | "database"
  | "oop"
  | "amdp-hana"
  | "alv"
  | "enhancements"
  | "bapis"
  | "forms"
  | "fiori-rap";

export interface Example {
  id: string;
  slug: string;
  title: string;
  description: string;
  code: string;
  category: ExampleCategory;
  tags: string[];
  playgroundReady?: boolean;
}

export const CATEGORY_LABELS: Record<ExampleCategory, string> = {
  basics: "Basics",
  database: "Database",
  oop: "OOP",
  "amdp-hana": "AMDP / HANA",
  alv: "ALV",
  enhancements: "Enhancements",
  bapis: "BAPIs",
  forms: "Forms",
  "fiori-rap": "Fiori RAP",
};

export const EXAMPLES: Example[] = [
  // ── Basics ─────────────────────────────────────────────────────────────────
  {
    id: "basics-hello-world",
    slug: "hello-world",
    category: "basics",
    tags: ["write", "report"],
    title: "Hello World",
    description: "The classic first ABAP program using WRITE and REPORT.",
    playgroundReady: true,
    code: `REPORT z_hello_world.
WRITE 'Hello, ABAP world!'.`,
  },
  {
    id: "basics-variables",
    slug: "variables",
    category: "basics",
    tags: ["data", "types", "string", "integer"],
    title: "Variable Declaration",
    description: "Declaring and initialising the most common ABAP variable types.",
    playgroundReady: true,
    code: `REPORT z_variables.
DATA lv_name   TYPE string VALUE 'Alice'.
DATA lv_age    TYPE i      VALUE 30.
DATA lv_salary TYPE p DECIMALS 2 VALUE '4500.75'.
DATA lv_flag   TYPE abap_bool VALUE abap_true.

WRITE: / 'Name:',   lv_name,
       / 'Age:',    lv_age,
       / 'Salary:', lv_salary,
       / 'Active:', lv_flag.`,
  },
  {
    id: "basics-string-ops",
    slug: "string-operations",
    category: "basics",
    tags: ["string", "concatenate", "template", "strlen", "to_upper"],
    title: "String Operations",
    description: "Common string manipulation: templates, case conversion, length, and contains.",
    playgroundReady: true,
    code: `REPORT z_string_ops.
DATA lv_first TYPE string VALUE 'Hello'.
DATA lv_last  TYPE string VALUE 'World'.

" Concatenation via string template
DATA(lv_full) = |{ lv_first } { lv_last }|.
WRITE: / lv_full.

" Length and case
WRITE: / 'Length:', strlen( lv_full ).
WRITE: / 'Upper:', to_upper( lv_full ).
WRITE: / 'Lower:', to_lower( lv_full ).

" Substring check
IF lv_full CS 'World'.
  WRITE: / 'Contains "World": yes'.
ENDIF.

" String number formatting
DATA lv_num TYPE i VALUE 42.
WRITE: / |The answer is { lv_num }.|.`,
  },
  {
    id: "basics-conditions",
    slug: "conditions",
    category: "basics",
    tags: ["if", "case", "elseif", "conditions"],
    title: "Conditions",
    description: "IF/ELSEIF/ELSE and CASE statements.",
    playgroundReady: true,
    code: `REPORT z_conditions.
DATA lv_score TYPE i VALUE 75.

" IF / ELSEIF / ELSE
IF lv_score >= 90.
  WRITE: / 'Grade: A'.
ELSEIF lv_score >= 75.
  WRITE: / 'Grade: B'.
ELSEIF lv_score >= 60.
  WRITE: / 'Grade: C'.
ELSE.
  WRITE: / 'Grade: F'.
ENDIF.

" CASE
DATA lv_day TYPE string VALUE 'MON'.
CASE lv_day.
  WHEN 'MON' OR 'TUE' OR 'WED' OR 'THU' OR 'FRI'.
    WRITE: / 'Weekday'.
  WHEN 'SAT' OR 'SUN'.
    WRITE: / 'Weekend'.
  WHEN OTHERS.
    WRITE: / 'Unknown day'.
ENDCASE.`,
  },
  {
    id: "basics-loops",
    slug: "loops",
    category: "basics",
    tags: ["do", "while", "loop", "iteration"],
    title: "Loops",
    description: "DO, WHILE, and DO … TIMES loop constructs.",
    playgroundReady: true,
    code: `REPORT z_loops.
" DO … TIMES
DO 3 TIMES.
  WRITE: / 'Iteration', sy-index.
ENDDO.

" WHILE
DATA lv_n TYPE i VALUE 1.
WHILE lv_n <= 5.
  WRITE: / lv_n.
  lv_n = lv_n + 1.
ENDWHILE.

" DO with EXIT
DATA lv_i TYPE i.
DO.
  lv_i = lv_i + 1.
  IF lv_i > 4.
    EXIT.
  ENDIF.
  WRITE: / 'Count:', lv_i.
ENDDO.`,
  },
  {
    id: "basics-internal-table",
    slug: "internal-table",
    category: "basics",
    tags: ["internal table", "itab", "loop", "append", "value"],
    title: "Internal Tables",
    description: "Create, populate, and loop over a standard internal table.",
    playgroundReady: true,
    code: `REPORT z_internal_table.
TYPES: BEGIN OF ty_employee,
         name   TYPE string,
         dept   TYPE string,
         salary TYPE p DECIMALS 2,
       END OF ty_employee.

DATA lt_employees TYPE TABLE OF ty_employee WITH EMPTY KEY.

APPEND VALUE ty_employee( name = 'Alice' dept = 'Dev'   salary = 5000 ) TO lt_employees.
APPEND VALUE ty_employee( name = 'Bob'   dept = 'Sales' salary = 4200 ) TO lt_employees.
APPEND VALUE ty_employee( name = 'Carol' dept = 'Dev'   salary = 5500 ) TO lt_employees.

LOOP AT lt_employees INTO DATA(ls_emp).
  WRITE: / ls_emp-name, ls_emp-dept, ls_emp-salary.
ENDLOOP.

" Filter with WHERE clause
WRITE: /.
WRITE: / '--- Dev team only ---'.
LOOP AT lt_employees INTO ls_emp WHERE dept = 'Dev'.
  WRITE: / ls_emp-name.
ENDLOOP.`,
  },
  {
    id: "basics-sorted-table",
    slug: "sorted-table",
    category: "basics",
    tags: ["sorted table", "binary search", "read table"],
    title: "Sorted Table & Binary Search",
    description: "Use a SORTED TABLE for fast key-based lookups.",
    playgroundReady: true,
    code: `REPORT z_sorted_table.
TYPES: BEGIN OF ty_item,
         id    TYPE i,
         label TYPE string,
       END OF ty_item.

DATA lt_items TYPE SORTED TABLE OF ty_item
  WITH UNIQUE KEY id.

INSERT VALUE ty_item( id = 3 label = 'Cherry' ) INTO TABLE lt_items.
INSERT VALUE ty_item( id = 1 label = 'Apple'  ) INTO TABLE lt_items.
INSERT VALUE ty_item( id = 2 label = 'Banana' ) INTO TABLE lt_items.

" Binary search by key
READ TABLE lt_items INTO DATA(ls) WITH TABLE KEY id = 2.
IF sy-subrc = 0.
  WRITE: / 'Found:', ls-label.
ENDIF.

" Loop in key order
LOOP AT lt_items INTO ls.
  WRITE: / ls-id, ls-label.
ENDLOOP.`,
  },

  // ── Database ───────────────────────────────────────────────────────────────
  {
    id: "db-select-single",
    slug: "select-single",
    category: "database",
    tags: ["SELECT", "SINGLE", "WHERE", "sy-subrc"],
    title: "SELECT SINGLE",
    description: "Fetch one row from a DB table. Checks sy-subrc for not-found.",
    code: `REPORT z_select_single.
DATA ls_mara TYPE mara.

SELECT SINGLE *
  FROM mara
  INTO ls_mara
  WHERE matnr = '000000000000000001'.

IF sy-subrc = 0.
  WRITE: / 'Material:', ls_mara-matnr.
  WRITE: / 'Type:',     ls_mara-mtart.
ELSE.
  WRITE: / 'Not found'.
ENDIF.`,
  },
  {
    id: "db-select-into-table",
    slug: "select-into-table",
    category: "database",
    tags: ["SELECT", "INTO TABLE", "modern", "inline"],
    title: "SELECT INTO TABLE (Modern)",
    description: "Bulk-select into an inline DATA declaration using host variables (@).",
    code: `REPORT z_select_table.
SELECT matnr, mbrsh, mtart
  FROM mara
  INTO TABLE @DATA(lt_mara)
  WHERE mtart = 'FERT'
  UP TO 20 ROWS.

LOOP AT lt_mara INTO DATA(ls_row).
  WRITE: / ls_row-matnr, ls_row-mtart.
ENDLOOP.

WRITE: / sy-dbcnt, 'rows selected.'.`,
  },
  {
    id: "db-join",
    slug: "inner-join",
    category: "database",
    tags: ["JOIN", "INNER JOIN", "multi-table"],
    title: "INNER JOIN",
    description: "Join two tables in Open SQL to retrieve combined fields.",
    code: `REPORT z_inner_join.
SELECT a~matnr, a~mtart, b~maktx
  FROM mara AS a
  INNER JOIN makt AS b
    ON  b~matnr = a~matnr
    AND b~spras = @sy-langu
  INTO TABLE @DATA(lt_result)
  WHERE a~mtart = 'FERT'
  UP TO 10 ROWS.

LOOP AT lt_result INTO DATA(ls).
  WRITE: / ls-matnr, ls-maktx.
ENDLOOP.`,
  },
  {
    id: "db-update",
    slug: "update",
    category: "database",
    tags: ["UPDATE", "SET", "COMMIT WORK"],
    title: "UPDATE + COMMIT",
    description: "Update specific DB fields and commit the LUW.",
    code: `REPORT z_update.
DATA lv_matnr TYPE matnr VALUE '000000000000000001'.

UPDATE mara
  SET laeda = sy-datum
  WHERE matnr = lv_matnr.

IF sy-subrc = 0.
  WRITE: / 'Updated', sy-dbcnt, 'row(s).'.
  COMMIT WORK.
ELSE.
  WRITE: / 'No rows matched.'.
ENDIF.`,
  },
  {
    id: "db-modify",
    slug: "modify",
    category: "database",
    tags: ["MODIFY", "INSERT", "UPDATE", "upsert"],
    title: "MODIFY (Upsert)",
    description: "Insert or update a row with a single MODIFY statement.",
    code: `REPORT z_modify.
DATA ls_zmy_table TYPE zmy_table.
ls_zmy_table-id        = 'KEY001'.
ls_zmy_table-value     = 'Hello'.
ls_zmy_table-changed   = sy-datum.

MODIFY zmy_table FROM ls_zmy_table.

IF sy-subrc = 0.
  COMMIT WORK.
  WRITE: / 'Saved successfully.'.
ELSE.
  ROLLBACK WORK.
  WRITE: / 'Save failed.'.
ENDIF.`,
  },

  // ── OOP ────────────────────────────────────────────────────────────────────
  {
    id: "oop-class-basics",
    slug: "class-basics",
    category: "oop",
    tags: ["class", "method", "constructor", "NEW"],
    title: "Class Basics",
    description: "Define a local class with constructor, attributes, and methods.",
    playgroundReady: true,
    code: `REPORT z_class_basics.
CLASS lcl_counter DEFINITION.
  PUBLIC SECTION.
    METHODS:
      constructor  IMPORTING iv_start TYPE i DEFAULT 0,
      increment,
      get_value    RETURNING VALUE(rv_count) TYPE i.
  PRIVATE SECTION.
    DATA mv_count TYPE i.
ENDCLASS.

CLASS lcl_counter IMPLEMENTATION.
  METHOD constructor.
    mv_count = iv_start.
  ENDMETHOD.
  METHOD increment.
    ADD 1 TO mv_count.
  ENDMETHOD.
  METHOD get_value.
    rv_count = mv_count.
  ENDMETHOD.
ENDCLASS.

START-OF-SELECTION.
  DATA(lo_counter) = NEW lcl_counter( 10 ).
  lo_counter->increment( ).
  lo_counter->increment( ).
  WRITE: / 'Count:', lo_counter->get_value( ).`,
  },
  {
    id: "oop-inheritance",
    slug: "inheritance",
    category: "oop",
    tags: ["inheritance", "INHERITING FROM", "REDEFINITION", "super"],
    title: "Inheritance",
    description: "Extend a base class and redefine a method in the subclass.",
    playgroundReady: true,
    code: `REPORT z_inheritance.
CLASS lcl_animal DEFINITION ABSTRACT.
  PUBLIC SECTION.
    METHODS:
      constructor IMPORTING iv_name TYPE string,
      speak       ABSTRACT.
  PROTECTED SECTION.
    DATA mv_name TYPE string.
ENDCLASS.
CLASS lcl_animal IMPLEMENTATION.
  METHOD constructor.
    mv_name = iv_name.
  ENDMETHOD.
ENDCLASS.

CLASS lcl_dog DEFINITION INHERITING FROM lcl_animal.
  PUBLIC SECTION.
    METHODS speak REDEFINITION.
ENDCLASS.
CLASS lcl_dog IMPLEMENTATION.
  METHOD speak.
    WRITE: / mv_name, 'says: Woof!'.
  ENDMETHOD.
ENDCLASS.

CLASS lcl_cat DEFINITION INHERITING FROM lcl_animal.
  PUBLIC SECTION.
    METHODS speak REDEFINITION.
ENDCLASS.
CLASS lcl_cat IMPLEMENTATION.
  METHOD speak.
    WRITE: / mv_name, 'says: Meow!'.
  ENDMETHOD.
ENDCLASS.

START-OF-SELECTION.
  DATA(lo_dog) = NEW lcl_dog( 'Rex' ).
  DATA(lo_cat) = NEW lcl_cat( 'Luna' ).
  lo_dog->speak( ).
  lo_cat->speak( ).`,
  },
  {
    id: "oop-interfaces",
    slug: "interfaces",
    category: "oop",
    tags: ["interface", "polymorphism", "CAST"],
    title: "Interfaces & Polymorphism",
    description: "Define an interface, implement it, and use polymorphic dispatch via CAST.",
    playgroundReady: true,
    code: `REPORT z_interfaces.
INTERFACE lif_printable.
  METHODS to_string RETURNING VALUE(rv_out) TYPE string.
ENDINTERFACE.

CLASS lcl_point DEFINITION.
  PUBLIC SECTION.
    INTERFACES lif_printable.
    METHODS constructor IMPORTING iv_x TYPE i iv_y TYPE i.
  PRIVATE SECTION.
    DATA mv_x TYPE i.
    DATA mv_y TYPE i.
ENDCLASS.
CLASS lcl_point IMPLEMENTATION.
  METHOD constructor.
    mv_x = iv_x.
    mv_y = iv_y.
  ENDMETHOD.
  METHOD lif_printable~to_string.
    rv_out = |Point({ mv_x }, { mv_y })|.
  ENDMETHOD.
ENDCLASS.

START-OF-SELECTION.
  DATA(lo_point) = NEW lcl_point( iv_x = 3 iv_y = 4 ).
  DATA(lo_print) = CAST lif_printable( lo_point ).
  WRITE: / lo_print->to_string( ).`,
  },
  {
    id: "oop-exception",
    slug: "exceptions",
    category: "oop",
    tags: ["exception", "TRY", "CATCH", "cx_root", "RAISE"],
    title: "Exception Handling",
    description: "Raise and catch class-based exceptions with TRY/CATCH.",
    playgroundReady: true,
    code: `REPORT z_exceptions.
CLASS lcx_division_by_zero DEFINITION
  INHERITING FROM cx_static_check.
  PUBLIC SECTION.
    METHODS constructor.
ENDCLASS.
CLASS lcx_division_by_zero IMPLEMENTATION.
  METHOD constructor.
    CALL METHOD super->constructor
      EXPORTING
        textid = cx_static_check=>cx_static_check.
  ENDMETHOD.
ENDCLASS.

CLASS lcl_math DEFINITION.
  PUBLIC SECTION.
    CLASS-METHODS divide
      IMPORTING iv_a         TYPE i
                iv_b         TYPE i
      RETURNING VALUE(rv_result) TYPE i
      RAISING   lcx_division_by_zero.
ENDCLASS.
CLASS lcl_math IMPLEMENTATION.
  METHOD divide.
    IF iv_b = 0.
      RAISE EXCEPTION TYPE lcx_division_by_zero.
    ENDIF.
    rv_result = iv_a / iv_b.
  ENDMETHOD.
ENDCLASS.

START-OF-SELECTION.
  TRY.
      WRITE: / lcl_math=>divide( iv_a = 10 iv_b = 2 ).
      WRITE: / lcl_math=>divide( iv_a = 10 iv_b = 0 ).
    CATCH lcx_division_by_zero.
      WRITE: / 'Caught: division by zero!'.
  ENDTRY.`,
  },

  // ── ALV ────────────────────────────────────────────────────────────────────
  {
    id: "alv-basic-grid",
    slug: "alv-basic-grid",
    category: "alv",
    tags: ["ALV", "CL_SALV_TABLE", "grid", "display"],
    title: "ALV Grid (CL_SALV_TABLE)",
    description: "Display an internal table in a modern ALV grid using CL_SALV_TABLE.",
    code: `REPORT z_alv_basic.
TYPES: BEGIN OF ty_row,
         carrid   TYPE s_carr_id,
         connid   TYPE s_conn_id,
         fldate   TYPE s_date,
         seatsmax TYPE s_seatsmax,
       END OF ty_row.

DATA lt_data TYPE TABLE OF ty_row WITH EMPTY KEY.

SELECT carrid, connid, fldate, seatsmax
  FROM sflight
  INTO TABLE @lt_data
  UP TO 50 ROWS.

TRY.
    DATA(lo_alv) = cl_salv_table=>factory(
      IMPORTING r_salv_table = DATA(lo_table)
      CHANGING  t_table      = lt_data ).

    lo_table->get_columns( )->set_optimize( abap_true ).
    lo_table->display( ).
  CATCH cx_salv_msg INTO DATA(lx).
    MESSAGE lx->get_text( ) TYPE 'E'.
ENDTRY.`,
  },
  {
    id: "alv-field-catalog",
    slug: "alv-field-catalog",
    category: "alv",
    tags: ["ALV", "field catalog", "REUSE_ALV_GRID_DISPLAY"],
    title: "ALV with Field Catalog",
    description: "Build a manual field catalog and call the classic ALV function module.",
    code: `REPORT z_alv_fieldcat.
DATA: lt_sflight  TYPE TABLE OF sflight,
      lt_fieldcat TYPE slis_t_fieldcat_alv.

SELECT * FROM sflight INTO TABLE lt_sflight UP TO 20 ROWS.

" Build field catalog
DATA ls_fc TYPE slis_fieldcat_alv.
ls_fc-fieldname = 'CARRID'.  ls_fc-seltext_m = 'Airline'. APPEND ls_fc TO lt_fieldcat. CLEAR ls_fc.
ls_fc-fieldname = 'CONNID'.  ls_fc-seltext_m = 'Flight'.  APPEND ls_fc TO lt_fieldcat. CLEAR ls_fc.
ls_fc-fieldname = 'FLDATE'.  ls_fc-seltext_m = 'Date'.    APPEND ls_fc TO lt_fieldcat. CLEAR ls_fc.
ls_fc-fieldname = 'PRICE'.   ls_fc-seltext_m = 'Price'.   APPEND ls_fc TO lt_fieldcat.

CALL FUNCTION 'REUSE_ALV_GRID_DISPLAY'
  EXPORTING
    it_fieldcat = lt_fieldcat
  TABLES
    t_outtab    = lt_sflight
  EXCEPTIONS
    OTHERS      = 1.`,
  },

  // ── BAPIs ─────────────────────────────────────────────────────────────────
  {
    id: "bapis-read-material",
    slug: "bapi-read-material",
    category: "bapis",
    tags: ["BAPI", "material", "BAPI_MATERIAL_GET_DETAIL"],
    title: "BAPI: Read Material",
    description: "Fetch material master data with BAPI_MATERIAL_GET_DETAIL.",
    code: `REPORT z_bapi_material.
DATA: ls_material TYPE bapimatall,
      ls_matplant TYPE bapimatplap,
      lt_return   TYPE TABLE OF bapiret2.

CALL FUNCTION 'BAPI_MATERIAL_GET_DETAIL'
  EXPORTING
    material              = '000000000000000001'
    plant                 = '1000'
  IMPORTING
    material_general_data = ls_material
    material_plant_data   = ls_matplant
  TABLES
    return                = lt_return.

" Check for errors
LOOP AT lt_return INTO DATA(ls_ret) WHERE type CA 'EAX'.
  MESSAGE ls_ret-message TYPE 'W'.
ENDLOOP.

WRITE: / 'Description:', ls_material-matl_desc.
WRITE: / 'Base UoM:',    ls_material-base_uom.`,
  },
  {
    id: "bapis-create-purchase-order",
    slug: "bapi-create-po",
    category: "bapis",
    tags: ["BAPI", "purchase order", "BAPI_PO_CREATE1", "COMMIT"],
    title: "BAPI: Create Purchase Order",
    description: "Create a purchase order header and item via BAPI_PO_CREATE1.",
    code: `REPORT z_bapi_create_po.
DATA: ls_header     TYPE bapimepoheader,
      ls_header_x   TYPE bapimepoheaderx,
      lt_items      TYPE TABLE OF bapimepoitem,
      lt_items_x    TYPE TABLE OF bapimepoitemx,
      lt_account    TYPE TABLE OF bapimepoaccountassignment,
      lt_account_x  TYPE TABLE OF bapimepoaccountassignmentx,
      lt_return     TYPE TABLE OF bapiret2,
      lv_po_number  TYPE ebeln.

" Header
ls_header-comp_code  = '1000'.
ls_header-purch_org  = '1000'.
ls_header-pur_group  = '001'.
ls_header-doc_type   = 'NB'.
ls_header-vendor     = '0000001000'.

ls_header_x-comp_code = 'X'. ls_header_x-purch_org = 'X'.
ls_header_x-pur_group = 'X'. ls_header_x-doc_type  = 'X'.
ls_header_x-vendor    = 'X'.

" Item
DATA ls_item   TYPE bapimepoitem.
DATA ls_item_x TYPE bapimepoitemx.
ls_item-po_item     = '00010'.
ls_item-material    = '000000000000000001'.
ls_item-plant       = '1000'.
ls_item-quantity    = 10.
ls_item-po_unit     = 'EA'.
ls_item-net_price   = '100.00'.
APPEND ls_item TO lt_items.

ls_item_x-po_item   = '00010'. ls_item_x-po_item_indc = 'X'.
ls_item_x-material  = 'X'. ls_item_x-plant = 'X'.
ls_item_x-quantity  = 'X'. ls_item_x-po_unit = 'X'. ls_item_x-net_price = 'X'.
APPEND ls_item_x TO lt_items_x.

CALL FUNCTION 'BAPI_PO_CREATE1'
  EXPORTING
    poheader       = ls_header
    poheaderx      = ls_header_x
  IMPORTING
    exppurchaseorder = lv_po_number
  TABLES
    poitem         = lt_items
    poitemx        = lt_items_x
    return         = lt_return.

" Handle errors or commit
IF NOT line_exists( lt_return[ type = 'E' ] ).
  CALL FUNCTION 'BAPI_TRANSACTION_COMMIT' EXPORTING wait = 'X'.
  WRITE: / 'Created PO:', lv_po_number.
ELSE.
  CALL FUNCTION 'BAPI_TRANSACTION_ROLLBACK'.
  LOOP AT lt_return INTO DATA(ls_err) WHERE type = 'E'.
    WRITE: / ls_err-message.
  ENDLOOP.
ENDIF.`,
  },

  // ── Enhancements ───────────────────────────────────────────────────────────
  {
    id: "enh-user-exit",
    slug: "user-exit",
    category: "enhancements",
    tags: ["user exit", "include", "enhancement"],
    title: "User Exit Include",
    description: "Pattern for implementing a user exit in a standard SAP include.",
    code: `" In the standard SAP EXIT_SAPMV45A_001 function group
" Include: ZXV45AU01

*&---------------------------------------------------------------------*
*& User-exit: USEREXIT_SAVE_DOCUMENT_PREPARE (VA01/VA02)
*&---------------------------------------------------------------------*

" Check: reject save if payment terms are missing on the header
IF vbak-zterm IS INITIAL.
  MESSAGE e000(zmsg) WITH 'Payment terms are required'.
ENDIF.

" Custom field default: set custom Z-field from header condition
CLEAR zfield.
READ TABLE konv INTO DATA(ls_konv)
  WITH KEY kschl = 'ZPR0'
  BINARY SEARCH.
IF sy-subrc = 0.
  zfield = ls_konv-kbetr.
ENDIF.`,
  },
  {
    id: "enh-badi",
    slug: "badi-implementation",
    category: "enhancements",
    tags: ["BAdI", "enhancement", "implementation"],
    title: "BAdI Implementation",
    description: "Skeleton for a BAdI implementation class.",
    code: `CLASS zcl_badi_mm_purc_req DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.

  PUBLIC SECTION.
    INTERFACES if_ex_me_purchreq_posted.

ENDCLASS.

CLASS zcl_badi_mm_purc_req IMPLEMENTATION.

  METHOD if_ex_me_purchreq_posted~posted.
    " im_eban: header of the created/changed purchase requisition
    " This method fires after successful save of a PR
    DATA(lv_banfn) = im_eban-banfn.

    " Example: send notification or update Z-table
    CALL FUNCTION 'Z_NOTIFY_PR_CREATED'
      EXPORTING
        iv_pr_number = lv_banfn
      EXCEPTIONS
        OTHERS = 1.
  ENDMETHOD.

ENDCLASS.`,
  },

  // ── AMDP / HANA ────────────────────────────────────────────────────────────
  {
    id: "amdp-basic",
    slug: "amdp-basic",
    category: "amdp-hana",
    tags: ["AMDP", "HANA", "SQLScript", "procedure"],
    title: "Basic AMDP",
    description: "An ABAP Managed Database Procedure (AMDP) with SQLScript body.",
    code: `CLASS zcl_amdp_demo DEFINITION
  PUBLIC FINAL
  CREATE PUBLIC.

  PUBLIC SECTION.
    INTERFACES if_amdp_marker_hdb.

    CLASS-METHODS get_top_materials
      IMPORTING
        VALUE(iv_plant)  TYPE werks_d
        VALUE(iv_rows)   TYPE i DEFAULT 10
      EXPORTING
        VALUE(et_result) TYPE STANDARD TABLE OF mard
      RAISING
        cx_amdp_error.
ENDCLASS.

CLASS zcl_amdp_demo IMPLEMENTATION.
  METHOD get_top_materials
    BY DATABASE PROCEDURE
      FOR HDB
      LANGUAGE SQLSCRIPT
      USING mard.

    et_result = SELECT TOP :iv_rows
                  matnr, werks, lgort, labst
                FROM mard
                WHERE werks = :iv_plant
                ORDER BY labst DESC;
  ENDMETHOD.
ENDCLASS.`,
  },
  {
    id: "amdp-cds-consumption",
    slug: "cds-amdp",
    category: "amdp-hana",
    tags: ["CDS", "AMDP", "table function"],
    title: "CDS Table Function backed by AMDP",
    description: "Expose an AMDP result as a CDS table function consumable in Open SQL.",
    code: `" CDS View: ZTF_DEMO_STOCK
@EndUserText.label: 'Demo: AMDP-backed table function'
define table function ZTF_DEMO_STOCK
  with parameters
    p_plant : werks_d
returns {
  matnr : matnr;
  werks : werks_d;
  labst : labst;
}
implemented by method zcl_amdp_demo=>get_top_stock;

" ── AMDP class ─────────────────────────────────────────────────────────────
CLASS zcl_amdp_demo DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_amdp_marker_hdb.
    CLASS-METHODS get_top_stock
      FOR TABLE FUNCTION ZTF_DEMO_STOCK.
ENDCLASS.

CLASS zcl_amdp_demo IMPLEMENTATION.
  METHOD get_top_stock
    BY DATABASE FUNCTION FOR HDB LANGUAGE SQLSCRIPT USING mard.
    RETURN SELECT matnr, werks, labst
             FROM mard
             WHERE werks = :p_plant
             ORDER BY labst DESC;
  ENDMETHOD.
ENDCLASS.`,
  },

  // ── Forms ─────────────────────────────────────────────────────────────────
  {
    id: "forms-smartform-call",
    slug: "call-smartform",
    category: "forms",
    tags: ["Smartform", "SSF_FUNCTION_MODULE_NAME", "print"],
    title: "Call a Smartform",
    description: "Resolve the function module name and call a Smartform for printing.",
    code: `REPORT z_call_smartform.
DATA: lv_fm_name TYPE rs38l_fnam,
      ls_output  TYPE ssfcompop,
      ls_control TYPE ssfctrlop,
      lv_errobj  TYPE REF TO cx_root.

" Resolve the generated function module name
CALL FUNCTION 'SSF_FUNCTION_MODULE_NAME'
  EXPORTING
    formname           = 'Z_MY_FORM'
  IMPORTING
    fm_name            = lv_fm_name
  EXCEPTIONS
    no_form            = 1
    no_function_module = 2
    OTHERS             = 3.

IF sy-subrc <> 0.
  MESSAGE 'Smartform not found' TYPE 'E'.
ENDIF.

" Output options: print immediately
ls_output-tddest   = 'LP01'.
ls_output-tdimmed  = 'X'.
ls_control-no_open = ' '.

" Call the form
CALL FUNCTION lv_fm_name
  EXPORTING
    output_options = ls_output
    control_parameters = ls_control
  EXCEPTIONS
    formatting_error = 1
    internal_error   = 2
    send_error       = 3
    user_canceled    = 4
    OTHERS           = 5.

IF sy-subrc <> 0.
  MESSAGE 'Smartform error' TYPE 'W'.
ENDIF.`,
  },

  // ── Fiori RAP ──────────────────────────────────────────────────────────────
  {
    id: "rap-behavior-definition",
    slug: "rap-bdef",
    category: "fiori-rap",
    tags: ["RAP", "BDEF", "managed", "CRUD"],
    title: "Managed Behavior Definition",
    description: "A minimal RAP managed BDEF with create, update, and delete.",
    code: `managed implementation in class zbp_r_travel unique;
strict ( 2 );

define behavior for ZR_TravelTP alias Travel
  persistent table ztravel
  lock master
  authorization master ( instance )
  etag master LocalLastChangedAt
{
  field ( numbering : managed, readonly ) TravelId;
  field ( readonly ) CreatedAt, CreatedBy, LocalLastChangedAt,
                     LastChangedAt, LastChangedBy;

  create;
  update;
  delete;

  mapping for ztravel corresponding {
    TravelId           = travel_id;
    BeginDate          = begin_date;
    EndDate            = end_date;
    Description        = description;
    TotalPrice         = total_price;
    CreatedAt          = created_at;
    LastChangedAt      = last_changed_at;
    LocalLastChangedAt = local_last_changed_at;
  }
}`,
  },
  {
    id: "rap-action",
    slug: "rap-action",
    category: "fiori-rap",
    tags: ["RAP", "action", "bound action", "BDEF"],
    title: "RAP Bound Action",
    description: "Add a bound action to a RAP business object and implement it.",
    code: `" ── Behavior Definition ────────────────────────────────────────────────────
managed implementation in class zbp_r_travel unique;
strict ( 2 );

define behavior for ZR_TravelTP alias Travel
  persistent table ztravel
  lock master
  authorization master ( instance )
{
  create; update; delete;

  action acceptTravel result [1] $self;
  action rejectTravel result [1] $self;
}

" ── Behavior Implementation ─────────────────────────────────────────────────
CLASS lhc_travel DEFINITION INHERITING FROM cl_abap_behavior_handler.
  PRIVATE SECTION.
    METHODS accept_travel FOR MODIFY
      IMPORTING keys FOR ACTION travel~accepttravel RESULT result.
    METHODS reject_travel FOR MODIFY
      IMPORTING keys FOR ACTION travel~rejecttravel RESULT result.
ENDCLASS.

CLASS lhc_travel IMPLEMENTATION.
  METHOD accept_travel.
    MODIFY ENTITIES OF ZR_TravelTP IN LOCAL MODE
      ENTITY Travel
        UPDATE FIELDS ( Status )
        WITH VALUE #( FOR key IN keys
                        ( %tky    = key-%tky
                          Status  = 'A' ) ).
    READ ENTITIES OF ZR_TravelTP IN LOCAL MODE
      ENTITY Travel ALL FIELDS WITH
        CORRESPONDING #( keys )
      RESULT DATA(lt_travel).
    result = VALUE #( FOR row IN lt_travel
                        ( %tky    = row-%tky
                          %param  = row ) ).
  ENDMETHOD.

  METHOD reject_travel.
    MODIFY ENTITIES OF ZR_TravelTP IN LOCAL MODE
      ENTITY Travel
        UPDATE FIELDS ( Status )
        WITH VALUE #( FOR key IN keys
                        ( %tky   = key-%tky
                          Status = 'X' ) ).
    READ ENTITIES OF ZR_TravelTP IN LOCAL MODE
      ENTITY Travel ALL FIELDS WITH
        CORRESPONDING #( keys )
      RESULT DATA(lt_travel).
    result = VALUE #( FOR row IN lt_travel
                        ( %tky   = row-%tky
                          %param = row ) ).
  ENDMETHOD.
ENDCLASS.`,
  },
];

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as ExampleCategory[];

export function examplesByCategory(cat?: ExampleCategory | null): Example[] {
  if (!cat) return EXAMPLES;
  return EXAMPLES.filter((e) => e.category === cat);
}

export function encodeForPlayground(code: string): string {
  return btoa(unescape(encodeURIComponent(code)));
}
