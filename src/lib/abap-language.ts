import { StreamLanguage, HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import type { Extension } from "@codemirror/state";

const KEYWORDS = new Set([
  "IF", "ELSE", "ELSEIF", "ENDIF", "LOOP", "ENDLOOP", "DO", "ENDDO",
  "WHILE", "ENDWHILE", "CASE", "WHEN", "ENDCASE", "TRY", "CATCH", "CLEANUP",
  "ENDTRY", "AT", "ENDAT", "DATA", "TYPES", "CONSTANTS", "CLASS",
  "ENDCLASS", "INTERFACE", "INTERFACES", "METHOD", "ENDMETHOD", "FORM",
  "ENDFORM", "FUNCTION", "ENDFUNCTION", "MODULE", "ENDMODULE", "REPORT",
  "PROGRAM", "INCLUDE", "FUNCTION-POOL", "WRITE", "PERFORM", "CALL",
  "RAISE", "RETURN", "EXIT", "CHECK", "CONTINUE", "CLEAR", "FREE",
  "MOVE", "APPEND", "INSERT", "DELETE", "MODIFY", "READ", "COLLECT",
  "SORT", "SPLIT", "CONCATENATE", "CONDENSE", "TRANSLATE", "REPLACE",
  "SEARCH", "FIND", "DESCRIBE", "ASSIGN", "UNASSIGN", "CREATE", "OBJECT",
  "SUBMIT", "MESSAGE", "TRANSFER", "OPEN", "CLOSE", "COMMIT", "ROLLBACK",
  "SET", "GET", "IMPORT", "EXPORT", "AUTHORITY-CHECK", "SELECT", "FROM",
  "WHERE", "INTO", "ORDER", "BY", "GROUP", "HAVING", "UNION",
  "ENDSELECT", "UPDATE", "OF", "LIKE", "TABLE", "HASHED", "SORTED",
  "STANDARD", "OCCURS", "BEGIN", "END", "STRUCTURE", "REF", "REFERENCE",
  "VALUE", "INITIAL", "DEFAULT", "OBLIGATORY", "IMPORTING", "EXPORTING",
  "CHANGING", "RETURNING", "RESULT", "EXCEPTIONS", "RAISING", "FOR",
  "IN", "PUBLIC", "PRIVATE", "PROTECTED", "STATIC", "ABSTRACT", "FINAL",
  "DEFINITION", "IMPLEMENTATION", "DEFERRED", "GLOBAL", "INHERITING",
  "ALIASES", "SECTION", "FRIENDS", "EVENTS", "METHODS", "CLASS-METHODS",
  "CLASS-DATA", "CLASS-EVENTS", "FIELD-SYMBOLS", "ASSIGNING", "NEW",
  "CAST", "CONV", "COND", "SWITCH", "REDUCE", "FILTER", "CORRESPONDING",
  "LET", "SELECTION-SCREEN", "SELECT-OPTIONS", "PARAMETERS",
  "START-OF-SELECTION", "END-OF-SELECTION", "TOP-OF-PAGE",
  "END-OF-PAGE", "WORK", "USING", "TYPE",
]);

const BOOLEAN_OPS = new Set([
  "AND", "OR", "NOT", "IS", "EQ", "NE", "LT", "GT", "LE", "GE",
  "BETWEEN", "BOUND", "SUPPLIED", "REQUESTED", "ASSIGNED", "INITIAL",
  "INSTANCE", "OF", "CA", "CO", "CP", "CS", "NA", "NP",
]);

const BUILTIN_TYPES = new Set([
  "STRING", "INTEGER", "INT4", "INT8", "FLOAT", "CHAR", "NUMC", "DATS",
  "TIMS", "DECFLOAT16", "DECFLOAT34", "XSTRING", "BOOLEAN", "ABAP_BOOL",
  "ABAP_BOOL_TRUE", "ABAP_BOOL_FALSE",
]);

interface AbapState {
  lastToken: string | null;
}

const abapMode = {
  name: "abap",
  startState(): AbapState {
    return { lastToken: null };
  },
  token(stream: any, state: AbapState): string | null {
    // * comment at start of line
    if (stream.sol() && stream.peek() === "*") {
      stream.skipToEnd();
      state.lastToken = "comment";
      return "comment";
    }

    if (stream.eatSpace()) return null;

    // Inline comment: "
    if (stream.peek() === '"') {
      stream.skipToEnd();
      state.lastToken = "comment";
      return "comment";
    }

    // Pipe template string |...|
    if (stream.eat("|")) {
      let depth = 0;
      while (!stream.eol()) {
        const ch = stream.next();
        if (ch === "{") depth++;
        else if (ch === "}") depth--;
        else if (ch === "|" && depth === 0) break;
      }
      state.lastToken = "string";
      return "string";
    }

    // Single-quoted string
    if (stream.eat("'")) {
      while (!stream.eol()) {
        if (stream.eat("'")) {
          if (stream.peek() !== "'") break;
          stream.eat("'"); // escaped ''
        } else {
          stream.next();
        }
      }
      state.lastToken = "string";
      return "string";
    }

    // Backtick string
    if (stream.eat("`")) {
      while (!stream.eol() && stream.peek() !== "`") stream.next();
      stream.eat("`");
      state.lastToken = "string";
      return "string";
    }

    // Number (integer or decimal)
    if (stream.match(/^\d+(\.\d*)?/)) {
      state.lastToken = "number";
      return "number";
    }

    // Identifiers, keywords, types, operators
    if (stream.match(/^[A-Za-z_][A-Za-z0-9_\-]*/)) {
      const word = stream.current().toUpperCase();
      if (KEYWORDS.has(word)) { state.lastToken = "keyword"; return "keyword"; }
      if (BOOLEAN_OPS.has(word)) { state.lastToken = "operator"; return "operator"; }
      if (BUILTIN_TYPES.has(word)) { state.lastToken = "typeName"; return "typeName"; }
      state.lastToken = null;
      return null;
    }

    // Symbols / punctuation
    if (stream.match(/^[=<>+\-*/.,;:()\[\]!&|@%^~]/)) {
      state.lastToken = "operator";
      return "operator";
    }

    stream.next();
    state.lastToken = null;
    return null;
  },
};

export const abapLanguage = StreamLanguage.define(abapMode);

// Uses CSS variables so both light and dark themes work (vars defined in styles.css)
export const abapHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword,   color: "var(--cm-keyword)",   fontWeight: "600" },
  { tag: tags.operator,  color: "var(--cm-operator)" },
  { tag: tags.string,    color: "var(--cm-string)" },
  { tag: tags.number,    color: "var(--cm-number)" },
  { tag: tags.comment,   color: "var(--cm-comment)",   fontStyle: "italic" },
  { tag: tags.typeName,  color: "var(--cm-type)",      fontStyle: "italic" },
]);

export const abapSyntax: Extension = [
  abapLanguage,
  syntaxHighlighting(abapHighlightStyle),
];
