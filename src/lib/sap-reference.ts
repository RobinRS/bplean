// ── Types ─────────────────────────────────────────────────────────────────────

export interface SapTableField {
  name: string;
  type: string;
  desc: string;
  key?: boolean;
}

export interface SapTable {
  name: string;
  description: string;
  longDesc?: string;
  module: string[];
  tableType: "transparent" | "pool" | "cluster" | "view";
  fields: SapTableField[];
  relatedTransactions: string[];
  relatedTables?: string[];
}

export interface SapTransaction {
  code: string;
  description: string;
  longDesc?: string;
  module: string[];
  area: string;
  type: "create" | "change" | "display" | "report" | "execute" | "config";
  relatedTables: string[];
  relatedTransactions?: string[];
}

// ── Tables ────────────────────────────────────────────────────────────────────

export const SAP_TABLES: SapTable[] = [
  // ── Materials Management ─────────────────────────────────────────────────
  {
    name: "MARA",
    description: "General Material Data",
    longDesc: "Central material master table containing material-level data that is not plant or storage location specific. One row per material number.",
    module: ["MM", "PP", "SD"],
    tableType: "transparent",
    fields: [
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number", key: true },
      { name: "MTART", type: "CHAR(4)", desc: "Material Type" },
      { name: "MATKL", type: "CHAR(9)", desc: "Material Group" },
      { name: "MEINS", type: "UNIT(3)", desc: "Base Unit of Measure" },
      { name: "BISMT", type: "CHAR(18)", desc: "Old Material Number" },
      { name: "LABOR", type: "CHAR(3)", desc: "Laboratory / Design Office" },
      { name: "MSTAE", type: "CHAR(2)", desc: "Cross-Plant Material Status" },
    ],
    relatedTransactions: ["MM01", "MM02", "MM03", "MMBE", "MB51"],
    relatedTables: ["MARC", "MARD", "MAKT", "MVKE"],
  },
  {
    name: "MARC",
    description: "Plant Data for Material",
    longDesc: "Plant-level extension of the material master. One row per material/plant combination.",
    module: ["MM", "PP"],
    tableType: "transparent",
    fields: [
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number", key: true },
      { name: "WERKS", type: "CHAR(4)", desc: "Plant", key: true },
      { name: "EKGRP", type: "CHAR(3)", desc: "Purchasing Group" },
      { name: "DISMM", type: "CHAR(2)", desc: "MRP Type" },
      { name: "DISPO", type: "CHAR(3)", desc: "MRP Controller" },
      { name: "MINBE", type: "QUAN(13,3)", desc: "Reorder Point" },
      { name: "EISBE", type: "QUAN(13,3)", desc: "Safety Stock" },
    ],
    relatedTransactions: ["MM02", "MM03", "MD01", "MD04"],
    relatedTables: ["MARA", "MARD", "EBAN"],
  },
  {
    name: "MARD",
    description: "Storage Location Data for Material",
    longDesc: "Storage location-level stock data for materials. One row per material/plant/storage location.",
    module: ["MM", "WM"],
    tableType: "transparent",
    fields: [
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number", key: true },
      { name: "WERKS", type: "CHAR(4)", desc: "Plant", key: true },
      { name: "LGORT", type: "CHAR(4)", desc: "Storage Location", key: true },
      { name: "LABST", type: "QUAN(13,3)", desc: "Valuated Unrestricted-Use Stock" },
      { name: "UMLME", type: "QUAN(13,3)", desc: "Stock in Transfer (SLoc to SLoc)" },
      { name: "INSME", type: "QUAN(13,3)", desc: "Stock in Quality Inspection" },
      { name: "EINME", type: "QUAN(13,3)", desc: "Stock on Order" },
    ],
    relatedTransactions: ["MMBE", "MB52", "MIGO"],
    relatedTables: ["MARA", "MARC", "MSEG"],
  },
  {
    name: "EKKO",
    description: "Purchasing Document Header",
    longDesc: "Header table for all purchasing documents — purchase orders, contracts, scheduling agreements, and RFQs.",
    module: ["MM"],
    tableType: "transparent",
    fields: [
      { name: "EBELN", type: "CHAR(10)", desc: "Purchasing Document Number", key: true },
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code" },
      { name: "BSTYP", type: "CHAR(1)", desc: "Purchasing Document Category" },
      { name: "BSART", type: "CHAR(4)", desc: "Purchasing Document Type" },
      { name: "LIFNR", type: "CHAR(10)", desc: "Vendor Account Number" },
      { name: "EKGRP", type: "CHAR(3)", desc: "Purchasing Group" },
      { name: "BEDAT", type: "DATS", desc: "Purchase Order Date" },
      { name: "WAERS", type: "CUKY(5)", desc: "Currency Key" },
    ],
    relatedTransactions: ["ME21N", "ME22N", "ME23N", "ME2M", "ME2N"],
    relatedTables: ["EKPO", "EBAN", "EKET", "LFA1"],
  },
  {
    name: "EKPO",
    description: "Purchasing Document Item",
    longDesc: "Item data for purchasing documents — one row per PO line item.",
    module: ["MM"],
    tableType: "transparent",
    fields: [
      { name: "EBELN", type: "CHAR(10)", desc: "Purchasing Document Number", key: true },
      { name: "EBELP", type: "NUMC(5)", desc: "Item Number of Purchasing Document", key: true },
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number" },
      { name: "WERKS", type: "CHAR(4)", desc: "Plant" },
      { name: "MENGE", type: "QUAN(13,3)", desc: "Purchase Order Quantity" },
      { name: "MEINS", type: "UNIT(3)", desc: "Purchase Order Unit of Measure" },
      { name: "NETPR", type: "CURR(11,2)", desc: "Net Price in Purchasing Document" },
      { name: "EINDT", type: "DATS", desc: "Item Delivery Date" },
    ],
    relatedTransactions: ["ME21N", "ME23N", "ME2M"],
    relatedTables: ["EKKO", "EKET", "EBAN"],
  },
  {
    name: "MSEG",
    description: "Document Segment: Material",
    longDesc: "Line items of material documents (goods movements). Each goods movement generates rows in MSEG (items) and MKPF (header).",
    module: ["MM", "PP", "SD"],
    tableType: "transparent",
    fields: [
      { name: "MBLNR", type: "CHAR(10)", desc: "Number of Material Document", key: true },
      { name: "MJAHR", type: "NUMC(4)", desc: "Material Document Year", key: true },
      { name: "ZEILE", type: "NUMC(4)", desc: "Item in Material Document", key: true },
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number" },
      { name: "WERKS", type: "CHAR(4)", desc: "Plant" },
      { name: "LGORT", type: "CHAR(4)", desc: "Storage Location" },
      { name: "BWART", type: "CHAR(3)", desc: "Movement Type" },
      { name: "MENGE", type: "QUAN(13,3)", desc: "Quantity" },
      { name: "EBELN", type: "CHAR(10)", desc: "Purchasing Document Number" },
    ],
    relatedTransactions: ["MIGO", "MB51", "MB52"],
    relatedTables: ["MKPF", "MARA", "EKKO"],
  },
  {
    name: "MKPF",
    description: "Header: Material Document",
    longDesc: "Header record for material documents created by goods movements.",
    module: ["MM", "PP"],
    tableType: "transparent",
    fields: [
      { name: "MBLNR", type: "CHAR(10)", desc: "Number of Material Document", key: true },
      { name: "MJAHR", type: "NUMC(4)", desc: "Material Document Year", key: true },
      { name: "BUDAT", type: "DATS", desc: "Posting Date in the Document" },
      { name: "USNAM", type: "CHAR(12)", desc: "User Name" },
    ],
    relatedTransactions: ["MIGO", "MB51"],
    relatedTables: ["MSEG"],
  },
  {
    name: "LFA1",
    description: "Vendor Master (General Section)",
    longDesc: "Client-level general data for vendors — name, address, bank details.",
    module: ["MM", "FI"],
    tableType: "transparent",
    fields: [
      { name: "LIFNR", type: "CHAR(10)", desc: "Account Number of Vendor", key: true },
      { name: "LAND1", type: "CHAR(3)", desc: "Country Key" },
      { name: "NAME1", type: "CHAR(35)", desc: "Name 1" },
      { name: "ORT01", type: "CHAR(35)", desc: "City" },
      { name: "STRAS", type: "CHAR(35)", desc: "Street and House Number" },
      { name: "KTOKK", type: "CHAR(4)", desc: "Vendor Account Group" },
    ],
    relatedTransactions: ["MK01", "MK02", "MK03", "FK01", "ME21N"],
    relatedTables: ["LFB1", "EKKO", "BSEG"],
  },
  {
    name: "LFB1",
    description: "Vendor Master (Company Code)",
    longDesc: "Company-code-level accounting data for vendors.",
    module: ["MM", "FI"],
    tableType: "transparent",
    fields: [
      { name: "LIFNR", type: "CHAR(10)", desc: "Account Number of Vendor", key: true },
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code", key: true },
      { name: "AKONT", type: "CHAR(10)", desc: "Reconciliation Account in General Ledger" },
      { name: "ZTERM", type: "CHAR(4)", desc: "Payment Terms" },
      { name: "ZWELS", type: "CHAR(10)", desc: "Payment Methods" },
    ],
    relatedTransactions: ["FK01", "FK02", "FK03", "F110"],
    relatedTables: ["LFA1", "BSEG"],
  },
  {
    name: "EBAN",
    description: "Purchase Requisition",
    longDesc: "Purchase requisition line items. Each line is one item of a purchase requisition.",
    module: ["MM"],
    tableType: "transparent",
    fields: [
      { name: "BANFN", type: "CHAR(10)", desc: "Purchase Requisition Number", key: true },
      { name: "BNFPO", type: "NUMC(5)", desc: "Item Number of Purchase Requisition", key: true },
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number" },
      { name: "MENGE", type: "QUAN(13,3)", desc: "Purchase Requisition Quantity" },
      { name: "BADAT", type: "DATS", desc: "Requisition Date" },
      { name: "WERKS", type: "CHAR(4)", desc: "Plant" },
    ],
    relatedTransactions: ["ME51N", "ME52N", "ME53N"],
    relatedTables: ["EKKO", "EKPO", "MARC"],
  },
  // ── Sales & Distribution ──────────────────────────────────────────────────
  {
    name: "VBAK",
    description: "Sales Document Header Data",
    longDesc: "Header data for all SD sales documents — orders, quotations, contracts, scheduling agreements.",
    module: ["SD"],
    tableType: "transparent",
    fields: [
      { name: "VBELN", type: "CHAR(10)", desc: "Sales and Distribution Document Number", key: true },
      { name: "AUART", type: "CHAR(4)", desc: "Sales Document Type" },
      { name: "VKORG", type: "CHAR(4)", desc: "Sales Organization" },
      { name: "VTWEG", type: "CHAR(2)", desc: "Distribution Channel" },
      { name: "SPART", type: "CHAR(2)", desc: "Division" },
      { name: "KUNNR", type: "CHAR(10)", desc: "Sold-to Party" },
      { name: "ERDAT", type: "DATS", desc: "Date on Which Record Was Created" },
      { name: "WAERK", type: "CUKY(5)", desc: "SD Document Currency" },
    ],
    relatedTransactions: ["VA01", "VA02", "VA03", "VA05"],
    relatedTables: ["VBAP", "VBFA", "KNA1"],
  },
  {
    name: "VBAP",
    description: "Sales Document Item Data",
    longDesc: "Item data for SD sales documents. One row per document/item combination.",
    module: ["SD"],
    tableType: "transparent",
    fields: [
      { name: "VBELN", type: "CHAR(10)", desc: "Sales and Distribution Document Number", key: true },
      { name: "POSNR", type: "NUMC(6)", desc: "Item Number of the SD Document", key: true },
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number" },
      { name: "KWMENG", type: "QUAN(15,3)", desc: "Cumulative Order Quantity in Sales Units" },
      { name: "NETPR", type: "CURR(11,2)", desc: "Net Price" },
      { name: "WERKS", type: "CHAR(4)", desc: "Plant (Own or External)" },
    ],
    relatedTransactions: ["VA01", "VA02", "VA03"],
    relatedTables: ["VBAK", "VBFA", "MARA"],
  },
  {
    name: "VBFA",
    description: "Sales Document Flow",
    longDesc: "Document flow table linking SD documents together (e.g., quotation → order → delivery → billing). Key for tracing the end-to-end chain.",
    module: ["SD"],
    tableType: "transparent",
    fields: [
      { name: "VBELV", type: "CHAR(10)", desc: "Preceding SD Document Number", key: true },
      { name: "POSNV", type: "NUMC(6)", desc: "Preceding Item of SD Document", key: true },
      { name: "VBELN", type: "CHAR(10)", desc: "Subsequent Document Number", key: true },
      { name: "POSNN", type: "NUMC(6)", desc: "Subsequent Item", key: true },
      { name: "VBTYP_N", type: "CHAR(1)", desc: "Document Category of Subsequent Document" },
    ],
    relatedTransactions: ["VA03", "VF03", "VL03N"],
    relatedTables: ["VBAK", "VBRK", "LIKP"],
  },
  {
    name: "LIKP",
    description: "SD Document: Delivery Header Data",
    longDesc: "Header data for outbound and inbound deliveries in the SD and MM modules.",
    module: ["SD", "MM"],
    tableType: "transparent",
    fields: [
      { name: "VBELN", type: "CHAR(10)", desc: "Delivery", key: true },
      { name: "LFART", type: "CHAR(4)", desc: "Delivery Type" },
      { name: "KUNNR", type: "CHAR(10)", desc: "Ship-to Party" },
      { name: "LFDAT", type: "DATS", desc: "Delivery Date" },
      { name: "WAERK", type: "CUKY(5)", desc: "Document Currency" },
    ],
    relatedTransactions: ["VL01N", "VL02N", "VL03N", "VL10A"],
    relatedTables: ["LIPS", "VBFA", "VBAK"],
  },
  {
    name: "LIPS",
    description: "SD Document: Delivery Item Data",
    longDesc: "Item data for deliveries. References the corresponding sales order item and material.",
    module: ["SD"],
    tableType: "transparent",
    fields: [
      { name: "VBELN", type: "CHAR(10)", desc: "Delivery", key: true },
      { name: "POSNR", type: "NUMC(6)", desc: "Item Number", key: true },
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number" },
      { name: "LFIMG", type: "QUAN(13,3)", desc: "Actual Quantity Delivered (in Sales Units)" },
      { name: "LGORT", type: "CHAR(4)", desc: "Storage Location" },
    ],
    relatedTransactions: ["VL01N", "VL02N"],
    relatedTables: ["LIKP", "VBAP", "MARA"],
  },
  {
    name: "VBRK",
    description: "Billing Document Header",
    longDesc: "Header data for SD billing documents — invoices, credit memos, debit memos.",
    module: ["SD", "FI"],
    tableType: "transparent",
    fields: [
      { name: "VBELN", type: "CHAR(10)", desc: "Billing Document", key: true },
      { name: "FKART", type: "CHAR(4)", desc: "Billing Type" },
      { name: "KUNRG", type: "CHAR(10)", desc: "Payer" },
      { name: "FKDAT", type: "DATS", desc: "Billing Date for Billing Index and Printout" },
      { name: "WAERK", type: "CUKY(5)", desc: "SD Document Currency" },
      { name: "NETWR", type: "CURR(15,2)", desc: "Net Value in Document Currency" },
    ],
    relatedTransactions: ["VF01", "VF02", "VF03", "VF04"],
    relatedTables: ["VBRP", "VBFA", "BKPF"],
  },
  {
    name: "VBRP",
    description: "Billing Document Item",
    longDesc: "Item data for SD billing documents.",
    module: ["SD", "FI"],
    tableType: "transparent",
    fields: [
      { name: "VBELN", type: "CHAR(10)", desc: "Billing Document", key: true },
      { name: "POSNR", type: "NUMC(6)", desc: "Billing Item", key: true },
      { name: "MATNR", type: "CHAR(18)", desc: "Material Number" },
      { name: "FKIMG", type: "QUAN(13,3)", desc: "Actual Billed Quantity" },
      { name: "NETWR", type: "CURR(15,2)", desc: "Net Value of the Billing Item in Document Currency" },
    ],
    relatedTransactions: ["VF01", "VF02"],
    relatedTables: ["VBRK", "VBAP"],
  },
  {
    name: "KNA1",
    description: "General Data in Customer Master",
    longDesc: "Client-level general data for customers — name, address, communication data.",
    module: ["SD", "FI"],
    tableType: "transparent",
    fields: [
      { name: "KUNNR", type: "CHAR(10)", desc: "Customer Number", key: true },
      { name: "LAND1", type: "CHAR(3)", desc: "Country Key" },
      { name: "NAME1", type: "CHAR(35)", desc: "Name 1" },
      { name: "ORT01", type: "CHAR(35)", desc: "City" },
      { name: "KTOKD", type: "CHAR(4)", desc: "Customer Account Group" },
    ],
    relatedTransactions: ["VD01", "VD02", "VD03", "FD01", "FD02"],
    relatedTables: ["KNB1", "KNVV", "VBAK"],
  },
  {
    name: "KNB1",
    description: "Customer Master (Company Code)",
    longDesc: "Company-code-level accounting data for customers.",
    module: ["SD", "FI"],
    tableType: "transparent",
    fields: [
      { name: "KUNNR", type: "CHAR(10)", desc: "Customer Number", key: true },
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code", key: true },
      { name: "AKONT", type: "CHAR(10)", desc: "Reconciliation Account in General Ledger" },
      { name: "ZTERM", type: "CHAR(4)", desc: "Terms of Payment Key" },
    ],
    relatedTransactions: ["FD01", "FD02", "FD03"],
    relatedTables: ["KNA1", "BSEG"],
  },
  // ── Financial Accounting ──────────────────────────────────────────────────
  {
    name: "BKPF",
    description: "Accounting Document Header",
    longDesc: "Header table for all FI accounting documents. Every financial posting in SAP generates one BKPF row and multiple BSEG rows.",
    module: ["FI", "CO"],
    tableType: "transparent",
    fields: [
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code", key: true },
      { name: "BELNR", type: "CHAR(10)", desc: "Accounting Document Number", key: true },
      { name: "GJAHR", type: "NUMC(4)", desc: "Fiscal Year", key: true },
      { name: "BLART", type: "CHAR(2)", desc: "Document Type" },
      { name: "BLDAT", type: "DATS", desc: "Document Date in Document" },
      { name: "BUDAT", type: "DATS", desc: "Posting Date in the Document" },
      { name: "WAERS", type: "CUKY(5)", desc: "Currency Key" },
      { name: "USNAM", type: "CHAR(12)", desc: "User Name" },
    ],
    relatedTransactions: ["FB01", "FB02", "FB03", "FB60", "FB70"],
    relatedTables: ["BSEG", "VBRK", "RBKP"],
  },
  {
    name: "BSEG",
    description: "Accounting Document Segment",
    longDesc: "Line items for accounting documents. BSEG is a cluster table — do NOT query it with full table scans; use indexes or derived views (BSIS, BSAS, BSIK, BSAK, etc.) in Open SQL.",
    module: ["FI", "CO"],
    tableType: "cluster",
    fields: [
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code", key: true },
      { name: "BELNR", type: "CHAR(10)", desc: "Accounting Document Number", key: true },
      { name: "GJAHR", type: "NUMC(4)", desc: "Fiscal Year", key: true },
      { name: "BUZEI", type: "NUMC(3)", desc: "Number of Line Item Within Accounting Document", key: true },
      { name: "HKONT", type: "CHAR(10)", desc: "General Ledger Account" },
      { name: "DMBTR", type: "CURR(13,2)", desc: "Amount in Local Currency" },
      { name: "WRBTR", type: "CURR(13,2)", desc: "Amount in Document Currency" },
      { name: "LIFNR", type: "CHAR(10)", desc: "Account Number of Vendor" },
      { name: "KUNNR", type: "CHAR(10)", desc: "Customer Number" },
      { name: "KOSTL", type: "CHAR(10)", desc: "Cost Center" },
    ],
    relatedTransactions: ["FB01", "FB02", "FB03", "FS10N"],
    relatedTables: ["BKPF", "SKB1", "LFA1", "KNA1"],
  },
  {
    name: "SKA1",
    description: "G/L Account Master (Chart of Accounts)",
    longDesc: "Chart-of-accounts level data for G/L accounts — account type and description.",
    module: ["FI"],
    tableType: "transparent",
    fields: [
      { name: "KTOPL", type: "CHAR(4)", desc: "Chart of Accounts", key: true },
      { name: "SAKNR", type: "CHAR(10)", desc: "G/L Account Number", key: true },
      { name: "XBILK", type: "CHAR(1)", desc: "Account Is a Balance Sheet Account" },
      { name: "GVTYP", type: "CHAR(2)", desc: "P&L Statement Account Type" },
      { name: "KTOKS", type: "CHAR(4)", desc: "G/L Account Group" },
    ],
    relatedTransactions: ["FS00", "FS10N"],
    relatedTables: ["SKB1", "BSEG"],
  },
  {
    name: "RBKP",
    description: "Document Header: Invoice Receipt",
    longDesc: "Header of incoming invoices entered via MIRO (Logistics Invoice Verification).",
    module: ["MM", "FI"],
    tableType: "transparent",
    fields: [
      { name: "BELNR", type: "CHAR(10)", desc: "Document Number of an Invoice Document", key: true },
      { name: "GJAHR", type: "NUMC(4)", desc: "Fiscal Year", key: true },
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code" },
      { name: "BLDAT", type: "DATS", desc: "Document Date" },
      { name: "WRBTR", type: "CURR(13,2)", desc: "Amount in Document Currency" },
      { name: "LIFNR", type: "CHAR(10)", desc: "Vendor Account Number" },
    ],
    relatedTransactions: ["MIRO", "MIR4", "MIR6"],
    relatedTables: ["BKPF", "EKKO", "LFA1"],
  },
  // ── HR ────────────────────────────────────────────────────────────────────
  {
    name: "PA0001",
    description: "HR Master Record: Infotype 0001 (Org Assignment)",
    longDesc: "Organisational assignment infotype — stores which org unit, position, job, and cost center an employee belongs to.",
    module: ["HCM"],
    tableType: "transparent",
    fields: [
      { name: "PERNR", type: "NUMC(8)", desc: "Personnel Number", key: true },
      { name: "BEGDA", type: "DATS", desc: "Start Date", key: true },
      { name: "ENDDA", type: "DATS", desc: "End Date", key: true },
      { name: "BUKRS", type: "CHAR(4)", desc: "Company Code" },
      { name: "WERKS", type: "CHAR(4)", desc: "Personnel Area" },
      { name: "ORGEH", type: "NUMC(8)", desc: "Org Unit" },
      { name: "STELL", type: "CHAR(8)", desc: "Position" },
      { name: "KOSTL", type: "CHAR(10)", desc: "Cost Center" },
    ],
    relatedTransactions: ["PA20", "PA30", "PA40"],
    relatedTables: ["PA0002", "PA0008", "HRP1000"],
  },
  {
    name: "PA0002",
    description: "HR Master Record: Infotype 0002 (Personal Data)",
    longDesc: "Personal data infotype — name, date of birth, marital status.",
    module: ["HCM"],
    tableType: "transparent",
    fields: [
      { name: "PERNR", type: "NUMC(8)", desc: "Personnel Number", key: true },
      { name: "BEGDA", type: "DATS", desc: "Start Date", key: true },
      { name: "ENDDA", type: "DATS", desc: "End Date", key: true },
      { name: "NACHN", type: "CHAR(25)", desc: "Last Name" },
      { name: "VORNA", type: "CHAR(25)", desc: "First Name" },
      { name: "GBDAT", type: "DATS", desc: "Date of Birth" },
    ],
    relatedTransactions: ["PA20", "PA30"],
    relatedTables: ["PA0001", "PA0008"],
  },
  // ── ABAP / Technical ──────────────────────────────────────────────────────
  {
    name: "DD02L",
    description: "SAP Tables",
    longDesc: "ABAP Data Dictionary: list of all table definitions in the SAP system.",
    module: ["ABAP"],
    tableType: "transparent",
    fields: [
      { name: "TABNAME", type: "CHAR(30)", desc: "Table Name", key: true },
      { name: "TABCLASS", type: "CHAR(10)", desc: "Table Category (TRANSP, POOL, CLUSTER, VIEW)" },
      { name: "CLIDEP", type: "CHAR(1)", desc: "Client-Specific Table" },
      { name: "CONTFLAG", type: "CHAR(1)", desc: "Delivery Class" },
    ],
    relatedTransactions: ["SE11", "SE16N", "SE16"],
    relatedTables: ["DD03L", "TADIR"],
  },
  {
    name: "DD03L",
    description: "Table Fields",
    longDesc: "ABAP Data Dictionary: field definitions for all tables and structures.",
    module: ["ABAP"],
    tableType: "transparent",
    fields: [
      { name: "TABNAME", type: "CHAR(30)", desc: "Table Name", key: true },
      { name: "FIELDNAME", type: "CHAR(30)", desc: "Field Name", key: true },
      { name: "POSITION", type: "NUMC(4)", desc: "Position of Field in Table" },
      { name: "KEYFLAG", type: "CHAR(1)", desc: "Key Field" },
      { name: "DATATYPE", type: "CHAR(4)", desc: "ABAP Built-In Type" },
      { name: "LENG", type: "NUMC(6)", desc: "Field Length" },
    ],
    relatedTransactions: ["SE11", "SE16N"],
    relatedTables: ["DD02L"],
  },
  {
    name: "TADIR",
    description: "Directory of Repository Objects",
    longDesc: "Catalogue of all ABAP repository objects (programs, classes, function groups, tables, etc.) and which transport request they belong to.",
    module: ["ABAP"],
    tableType: "transparent",
    fields: [
      { name: "PGMID", type: "CHAR(4)", desc: "Program ID (e.g. R3TR)", key: true },
      { name: "OBJECT", type: "CHAR(4)", desc: "Object Type (PROG, CLAS, FUGR, TABL, …)", key: true },
      { name: "OBJ_NAME", type: "CHAR(40)", desc: "Object Name", key: true },
      { name: "DEVCLASS", type: "CHAR(30)", desc: "Package" },
      { name: "AUTHOR", type: "CHAR(12)", desc: "Person Who Created the Object" },
      { name: "SRCSYSTEM", type: "CHAR(10)", desc: "System in which the object was created" },
    ],
    relatedTransactions: ["SE80", "SE38", "STMS"],
    relatedTables: ["E071", "REPOSRC"],
  },
  {
    name: "E070",
    description: "Transport Request Headers",
    longDesc: "Header information for transport requests and tasks managed by the Transport Management System.",
    module: ["ABAP", "BASIS"],
    tableType: "transparent",
    fields: [
      { name: "TRKORR", type: "CHAR(20)", desc: "Transport Request Number", key: true },
      { name: "TRSTATUS", type: "CHAR(1)", desc: "Status of Transport Request" },
      { name: "TRFUNCTION", type: "CHAR(1)", desc: "Type of Transport Request (Workbench, Customising…)" },
      { name: "AS4USER", type: "CHAR(12)", desc: "Person Responsible for the Request" },
      { name: "AS4DATE", type: "DATS", desc: "Date of Last Change" },
    ],
    relatedTransactions: ["SE10", "STMS", "SE09"],
    relatedTables: ["E071", "TADIR"],
  },
  {
    name: "USR02",
    description: "Logon Data (Kernel-Side Use)",
    longDesc: "Stores logon data for SAP users including password hash, logon validity, and failed logon count.",
    module: ["BASIS"],
    tableType: "transparent",
    fields: [
      { name: "MANDT", type: "CLNT(3)", desc: "Client", key: true },
      { name: "BNAME", type: "CHAR(12)", desc: "User Name in User Master Record", key: true },
      { name: "GLTGV", type: "DATS", desc: "User Valid From" },
      { name: "GLTGB", type: "DATS", desc: "User Valid To" },
      { name: "USTYP", type: "CHAR(1)", desc: "User Type (A=Dialog, B=System, …)" },
      { name: "TRDAT", type: "DATS", desc: "Last Logon Date" },
    ],
    relatedTransactions: ["SU01", "SU10", "SUIM"],
    relatedTables: ["AGR_USERS", "USR04"],
  },
  {
    name: "AGR_USERS",
    description: "Assignment of Roles to Users",
    longDesc: "Stores which SAP roles (single and composite) are assigned to which users.",
    module: ["BASIS"],
    tableType: "transparent",
    fields: [
      { name: "MANDT", type: "CLNT(3)", desc: "Client", key: true },
      { name: "AGR_NAME", type: "CHAR(30)", desc: "Role Name", key: true },
      { name: "UNAME", type: "CHAR(12)", desc: "User Name", key: true },
      { name: "FROM_DAT", type: "DATS", desc: "Role Valid From" },
      { name: "TO_DAT", type: "DATS", desc: "Role Valid To" },
    ],
    relatedTransactions: ["PFCG", "SU01", "SUIM"],
    relatedTables: ["USR02", "AGR_1251"],
  },
];

// ── Transactions ──────────────────────────────────────────────────────────────

export const SAP_TRANSACTIONS: SapTransaction[] = [
  // ── MM ───────────────────────────────────────────────────────────────────
  { code: "MM01", description: "Create Material Master", module: ["MM"], area: "Materials Management", type: "create", relatedTables: ["MARA", "MARC", "MARD"], relatedTransactions: ["MM02", "MM03"] },
  { code: "MM02", description: "Change Material Master", module: ["MM"], area: "Materials Management", type: "change", relatedTables: ["MARA", "MARC", "MARD"], relatedTransactions: ["MM01", "MM03"] },
  { code: "MM03", description: "Display Material Master", module: ["MM"], area: "Materials Management", type: "display", relatedTables: ["MARA", "MARC", "MARD"], relatedTransactions: ["MM01", "MM02"] },
  { code: "ME21N", description: "Create Purchase Order", module: ["MM"], area: "Purchasing", type: "create", relatedTables: ["EKKO", "EKPO", "LFA1"], relatedTransactions: ["ME22N", "ME23N", "MIGO"] },
  { code: "ME22N", description: "Change Purchase Order", module: ["MM"], area: "Purchasing", type: "change", relatedTables: ["EKKO", "EKPO"], relatedTransactions: ["ME21N", "ME23N"] },
  { code: "ME23N", description: "Display Purchase Order", module: ["MM"], area: "Purchasing", type: "display", relatedTables: ["EKKO", "EKPO"], relatedTransactions: ["ME21N", "ME22N"] },
  { code: "ME51N", description: "Create Purchase Requisition", module: ["MM"], area: "Purchasing", type: "create", relatedTables: ["EBAN"], relatedTransactions: ["ME52N", "ME21N"] },
  { code: "ME52N", description: "Change Purchase Requisition", module: ["MM"], area: "Purchasing", type: "change", relatedTables: ["EBAN"], relatedTransactions: ["ME51N", "ME53N"] },
  { code: "ME53N", description: "Display Purchase Requisition", module: ["MM"], area: "Purchasing", type: "display", relatedTables: ["EBAN"], relatedTransactions: ["ME51N"] },
  { code: "MIGO", description: "Goods Movement (GR / GI / Transfer)", longDesc: "The central transaction for all goods movements in MM — goods receipt against PO, goods issue to cost center, stock transfers, and returns.", module: ["MM", "PP"], area: "Inventory Management", type: "create", relatedTables: ["MSEG", "MKPF", "MARD", "EKPO"], relatedTransactions: ["MB51", "MMBE"] },
  { code: "MIRO", description: "Enter Incoming Invoice (LIV)", module: ["MM", "FI"], area: "Invoice Verification", type: "create", relatedTables: ["RBKP", "BKPF", "BSEG", "EKKO"], relatedTransactions: ["MIR4", "F110"] },
  { code: "MMBE", description: "Stock Overview", module: ["MM"], area: "Inventory Management", type: "display", relatedTables: ["MARD", "MARA"], relatedTransactions: ["MB52", "MIGO"] },
  { code: "MB51", description: "Material Document List", module: ["MM"], area: "Inventory Management", type: "report", relatedTables: ["MSEG", "MKPF"], relatedTransactions: ["MIGO"] },
  { code: "MK01", description: "Create Vendor (Purchasing View)", module: ["MM"], area: "Vendor Master", type: "create", relatedTables: ["LFA1", "LFB1"], relatedTransactions: ["MK02", "FK01"] },
  { code: "MK02", description: "Change Vendor (Purchasing)", module: ["MM"], area: "Vendor Master", type: "change", relatedTables: ["LFA1"], relatedTransactions: ["MK01", "MK03"] },
  { code: "ME2M", description: "Purchase Orders by Material", module: ["MM"], area: "Purchasing", type: "report", relatedTables: ["EKKO", "EKPO"], relatedTransactions: ["ME23N"] },
  { code: "MI01", description: "Create Physical Inventory Document", module: ["MM"], area: "Inventory Management", type: "create", relatedTables: ["MARD"], relatedTransactions: ["MI04", "MI07"] },
  // ── SD ───────────────────────────────────────────────────────────────────
  { code: "VA01", description: "Create Sales Order", module: ["SD"], area: "Sales", type: "create", relatedTables: ["VBAK", "VBAP", "VBFA"], relatedTransactions: ["VA02", "VA03", "VL01N"] },
  { code: "VA02", description: "Change Sales Order", module: ["SD"], area: "Sales", type: "change", relatedTables: ["VBAK", "VBAP"], relatedTransactions: ["VA01", "VA03"] },
  { code: "VA03", description: "Display Sales Order", module: ["SD"], area: "Sales", type: "display", relatedTables: ["VBAK", "VBAP", "VBFA"], relatedTransactions: ["VA01", "VA02"] },
  { code: "VA21", description: "Create Quotation", module: ["SD"], area: "Pre-Sales", type: "create", relatedTables: ["VBAK", "VBAP"], relatedTransactions: ["VA01"] },
  { code: "VL01N", description: "Create Outbound Delivery", module: ["SD", "MM"], area: "Shipping", type: "create", relatedTables: ["LIKP", "LIPS", "VBFA"], relatedTransactions: ["VL02N", "VF01"] },
  { code: "VL02N", description: "Change Outbound Delivery", module: ["SD"], area: "Shipping", type: "change", relatedTables: ["LIKP", "LIPS"], relatedTransactions: ["VL01N", "VL03N"] },
  { code: "VL10A", description: "Delivery Due List", module: ["SD"], area: "Shipping", type: "execute", relatedTables: ["LIKP", "VBAK"], relatedTransactions: ["VL01N"] },
  { code: "VF01", description: "Create Billing Document", module: ["SD", "FI"], area: "Billing", type: "create", relatedTables: ["VBRK", "VBRP", "BKPF", "VBFA"], relatedTransactions: ["VF02", "VF03", "VF04"] },
  { code: "VF02", description: "Change Billing Document", module: ["SD"], area: "Billing", type: "change", relatedTables: ["VBRK", "VBRP"], relatedTransactions: ["VF01", "VF03"] },
  { code: "VF03", description: "Display Billing Document", module: ["SD"], area: "Billing", type: "display", relatedTables: ["VBRK", "VBRP"], relatedTransactions: ["VF01"] },
  { code: "VF04", description: "Billing Due List", module: ["SD"], area: "Billing", type: "execute", relatedTables: ["VBRK", "VBFA"], relatedTransactions: ["VF01"] },
  { code: "VK11", description: "Create Condition Record (Pricing)", module: ["SD"], area: "Pricing", type: "create", relatedTables: ["KONV"], relatedTransactions: ["VK12", "VK13"] },
  { code: "VD01", description: "Create Customer (Sales View)", module: ["SD"], area: "Customer Master", type: "create", relatedTables: ["KNA1", "KNVV"], relatedTransactions: ["VD02", "FD01"] },
  { code: "VA05", description: "List of Sales Orders", module: ["SD"], area: "Sales", type: "report", relatedTables: ["VBAK", "VBAP"], relatedTransactions: ["VA03"] },
  // ── FI ───────────────────────────────────────────────────────────────────
  { code: "FB01", description: "Post Document", module: ["FI"], area: "General Ledger", type: "create", relatedTables: ["BKPF", "BSEG"], relatedTransactions: ["FB02", "FB03"] },
  { code: "FB02", description: "Change Document", module: ["FI"], area: "General Ledger", type: "change", relatedTables: ["BKPF", "BSEG"], relatedTransactions: ["FB01", "FB03"] },
  { code: "FB03", description: "Display Document", module: ["FI"], area: "General Ledger", type: "display", relatedTables: ["BKPF", "BSEG"], relatedTransactions: ["FB01"] },
  { code: "FB60", description: "Enter Vendor Invoice", module: ["FI", "MM"], area: "Accounts Payable", type: "create", relatedTables: ["BKPF", "BSEG", "LFA1"], relatedTransactions: ["FB65", "F110"] },
  { code: "FB70", description: "Enter Customer Invoice", module: ["FI", "SD"], area: "Accounts Receivable", type: "create", relatedTables: ["BKPF", "BSEG", "KNA1"], relatedTransactions: ["F28"] },
  { code: "F110", description: "Automatic Payment Run", module: ["FI"], area: "Accounts Payable", type: "execute", relatedTables: ["BKPF", "BSEG", "LFB1", "REGUH"], relatedTransactions: ["FB60", "MIRO"] },
  { code: "F28", description: "Post Incoming Payment", module: ["FI"], area: "Accounts Receivable", type: "create", relatedTables: ["BKPF", "BSEG"], relatedTransactions: ["FB70"] },
  { code: "FS10N", description: "G/L Account Balance Display", module: ["FI"], area: "General Ledger", type: "report", relatedTables: ["BSEG", "SKA1"], relatedTransactions: ["FB03"] },
  { code: "FK01", description: "Create Vendor (Accounting)", module: ["FI"], area: "Vendor Master", type: "create", relatedTables: ["LFA1", "LFB1"], relatedTransactions: ["MK01", "FK02"] },
  { code: "FD01", description: "Create Customer (Accounting)", module: ["FI"], area: "Customer Master", type: "create", relatedTables: ["KNA1", "KNB1"], relatedTransactions: ["VD01", "FD02"] },
  { code: "FS00", description: "G/L Account Master Data", module: ["FI"], area: "General Ledger", type: "config", relatedTables: ["SKA1", "SKB1"], relatedTransactions: ["FS10N"] },
  { code: "AS01", description: "Create Asset Master", module: ["FI"], area: "Asset Accounting", type: "create", relatedTables: ["ANLA", "ANLZ"], relatedTransactions: ["AS02", "AS03"] },
  // ── CO ───────────────────────────────────────────────────────────────────
  { code: "KS01", description: "Create Cost Center", module: ["CO"], area: "Cost Center Accounting", type: "create", relatedTables: ["CSKS"], relatedTransactions: ["KS02", "KSB1"] },
  { code: "KSB1", description: "Cost Center: Actual Line Items", module: ["CO"], area: "Cost Center Accounting", type: "report", relatedTables: ["CSKS", "COSS", "COSP"], relatedTransactions: ["KS01"] },
  { code: "KE51", description: "Create Profit Center", module: ["CO"], area: "Profit Center Accounting", type: "create", relatedTables: ["CEPC"], relatedTransactions: ["KE52", "KE53"] },
  { code: "KO01", description: "Create Internal Order", module: ["CO"], area: "Internal Orders", type: "create", relatedTables: ["AUFK"], relatedTransactions: ["KO02", "KO88"] },
  { code: "KO88", description: "Settle Internal Order", module: ["CO"], area: "Internal Orders", type: "execute", relatedTables: ["AUFK", "BKPF"], relatedTransactions: ["KO01"] },
  { code: "CK11N", description: "Create Standard Cost Estimate", module: ["CO", "PP"], area: "Product Costing", type: "create", relatedTables: ["MARA", "STKO"], relatedTransactions: ["CK24"] },
  // ── HCM ──────────────────────────────────────────────────────────────────
  { code: "PA20", description: "Display HR Master Data", module: ["HCM"], area: "Personnel Administration", type: "display", relatedTables: ["PA0001", "PA0002"], relatedTransactions: ["PA30"] },
  { code: "PA30", description: "Maintain HR Master Data", module: ["HCM"], area: "Personnel Administration", type: "change", relatedTables: ["PA0001", "PA0002"], relatedTransactions: ["PA20", "PA40"] },
  { code: "PA40", description: "Personnel Actions", longDesc: "Executes HR personnel actions such as hiring, organisational reassignment, change in pay, or termination.", module: ["HCM"], area: "Personnel Administration", type: "execute", relatedTables: ["PA0000", "PA0001", "PA0002"], relatedTransactions: ["PA30"] },
  { code: "PP01", description: "Maintain Object (Org Management)", module: ["HCM"], area: "Org Management", type: "change", relatedTables: ["HRP1000", "HRP1001"], relatedTransactions: ["PA30"] },
  // ── PP ───────────────────────────────────────────────────────────────────
  { code: "MD01", description: "Run MRP (Plant Level)", module: ["PP"], area: "MRP", type: "execute", relatedTables: ["MARA", "MARC", "EBAN"], relatedTransactions: ["MD04", "ME21N"] },
  { code: "MD04", description: "Display Stock/Requirements List", module: ["PP", "MM"], area: "MRP", type: "display", relatedTables: ["MARC", "MARD", "EBAN", "MSEG"], relatedTransactions: ["MD01"] },
  { code: "CO01", description: "Create Production Order", module: ["PP"], area: "Production Orders", type: "create", relatedTables: ["AFKO", "AFPO"], relatedTransactions: ["CO11N", "MIGO"] },
  { code: "CO11N", description: "Confirm Production Order Operation", module: ["PP"], area: "Production Orders", type: "execute", relatedTables: ["AFKO", "MSEG"], relatedTransactions: ["CO01"] },
  { code: "CS01", description: "Create Bill of Material", module: ["PP", "MM"], area: "Bills of Material", type: "create", relatedTables: ["STKO", "STPO", "MAST"], relatedTransactions: ["CS02", "CS03"] },
  // ── ABAP / Technical ──────────────────────────────────────────────────────
  { code: "SE38", description: "ABAP Editor", module: ["ABAP"], area: "Development", type: "create", relatedTables: ["TRDIR", "REPOSRC", "TADIR"], relatedTransactions: ["SE80", "SE24"] },
  { code: "SE24", description: "Class Builder", module: ["ABAP"], area: "Development", type: "create", relatedTables: ["TADIR", "REPOSRC"], relatedTransactions: ["SE38", "SE80"] },
  { code: "SE11", description: "ABAP Dictionary", module: ["ABAP"], area: "Data Dictionary", type: "config", relatedTables: ["DD02L", "DD03L", "TADIR"], relatedTransactions: ["SE16N"] },
  { code: "SE16N", description: "General Table Display", module: ["ABAP"], area: "Data Dictionary", type: "display", relatedTables: ["DD02L", "DD03L"], relatedTransactions: ["SE11"] },
  { code: "SE80", description: "Object Navigator", module: ["ABAP"], area: "Development", type: "display", relatedTables: ["TADIR", "TRDIR"], relatedTransactions: ["SE38", "SE24"] },
  { code: "ST05", description: "Performance Trace (SQL Trace)", module: ["ABAP", "BASIS"], area: "Performance", type: "execute", relatedTables: [], relatedTransactions: ["SAT", "SM50"] },
  { code: "STMS", description: "Transport Management System", module: ["BASIS", "ABAP"], area: "Transport", type: "config", relatedTables: ["E070", "E071", "TADIR"], relatedTransactions: ["SE10", "SE09"] },
  { code: "SE10", description: "Transport Organizer", module: ["ABAP"], area: "Transport", type: "display", relatedTables: ["E070", "E071"], relatedTransactions: ["STMS"] },
  // ── BASIS ─────────────────────────────────────────────────────────────────
  { code: "SU01", description: "User Maintenance", module: ["BASIS"], area: "User Admin", type: "create", relatedTables: ["USR02", "AGR_USERS"], relatedTransactions: ["SU10", "PFCG"] },
  { code: "SU10", description: "Mass User Maintenance", module: ["BASIS"], area: "User Admin", type: "change", relatedTables: ["USR02"], relatedTransactions: ["SU01"] },
  { code: "PFCG", description: "Role Maintenance", module: ["BASIS"], area: "Authorizations", type: "config", relatedTables: ["AGR_USERS", "AGR_1251"], relatedTransactions: ["SU01", "SU24"] },
  { code: "SM37", description: "Background Job Overview", module: ["BASIS"], area: "Background Processing", type: "display", relatedTables: ["TBTCO"], relatedTransactions: ["SM36"] },
  { code: "SM50", description: "Process Overview (Work Processes)", module: ["BASIS"], area: "System Monitoring", type: "display", relatedTables: [], relatedTransactions: ["SM66", "SM21"] },
  { code: "SM21", description: "System Log", module: ["BASIS"], area: "System Monitoring", type: "display", relatedTables: [], relatedTransactions: ["ST22", "SM50"] },
  { code: "ST22", description: "ABAP Short Dump Analysis", module: ["BASIS", "ABAP"], area: "Error Analysis", type: "display", relatedTables: ["SNAP"], relatedTransactions: ["SM21"] },
];

// ── Lookup helpers ────────────────────────────────────────────────────────────

export function getTable(name: string): SapTable | undefined {
  return SAP_TABLES.find((t) => t.name.toUpperCase() === name.toUpperCase());
}

export function getTransaction(code: string): SapTransaction | undefined {
  return SAP_TRANSACTIONS.find(
    (t) => t.code.toUpperCase() === code.toUpperCase()
  );
}

export function searchTables(query: string): SapTable[] {
  const q = query.toLowerCase();
  return SAP_TABLES.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.module.some((m) => m.toLowerCase().includes(q))
  );
}

export function searchTransactions(query: string): SapTransaction[] {
  const q = query.toLowerCase();
  return SAP_TRANSACTIONS.filter(
    (t) =>
      t.code.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.module.some((m) => m.toLowerCase().includes(q)) ||
      t.area.toLowerCase().includes(q)
  );
}

// SAP namespace table names contain "/" (e.g. /BEV1/CHVW). "~" is a
// URL-unreserved character that never appears in SAP object names, so it is
// safe to use as a stand-in for "/" in route params.
export function encodeTableName(name: string): string {
  return name.replace(/\//g, "~");
}

export function decodeTableName(param: string): string {
  return param.replace(/~/g, "/");
}

export const MODULES_FOR_FILTER = [
  "ALL", "MM", "SD", "FI", "CO", "HCM", "PP", "BASIS", "ABAP",
] as const;
