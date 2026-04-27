/**
 * Self-test for top-level inline DATA declaration support.
 * Run with:  bun run scripts/test-inline.ts
 *
 * When the service detects top-level DATA(var) declarations it transparently
 * wraps the code in a FORM before transpiling. The result carries wrapped=true
 * so the UI can show a small "*" indicator.
 */

import { AbapTranspilerService, Version } from "../src/lib/abap-service.ts";

const _log = console.log;
console.log = () => {};  // silence service debug output

async function run(label: string, code: string, expect: { output: string; wrapped: boolean }, version = Version.v757): Promise<boolean> {
  const svc = new AbapTranspilerService(version);
  svc.addOrUpdateFile("zmain.prog.abap", code);
  try {
    const result = await svc.runFiles("zmain.prog.abap");
    const out = result.output.trim();
    const outputOk = out.includes(expect.output);
    const wrappedOk = result.wrapped === expect.wrapped;
    const pass = outputOk && wrappedOk;
    _log(`  ${pass ? "✓" : "✗"} ${label}`);
    if (!outputOk) _log(`      output: got "${out}", expected to contain "${expect.output}"`);
    if (!wrappedOk) _log(`      wrapped: got ${result.wrapped}, expected ${expect.wrapped}`);
    return pass;
  } catch (e) {
    _log(`  ✗ ${label}`);
    _log(`      error: ${e instanceof Error ? e.message : e}`);
    return false;
  }
}

_log("\n=== ABAP Inline Declaration Self-Test ===\n");

const results = await Promise.all([
  run(
    "Top-level inline DATA (v757) → wrapped",
    `DATA(lv_name) = 'Hello World'.\nWRITE lv_name.`,
    { output: "Hello World", wrapped: true },
  ),
  run(
    "Multiple top-level inline DATA (v757) → wrapped",
    `DATA(lv_a) = 'Hello'.\nDATA(lv_b) = ' World'.\nWRITE |{ lv_a }{ lv_b }|.`,
    { output: "Hello World", wrapped: true },
  ),
  run(
    "FORM-wrapped inline DATA (v757) → not wrapped",
    `PERFORM main.\nFORM main.\n  DATA(lv_name) = 'Hello World'.\n  WRITE lv_name.\nENDFORM.`,
    { output: "Hello World", wrapped: false },
  ),
  run(
    "Traditional DATA at top level (v757) → not wrapped",
    `DATA lv_name TYPE string.\nlv_name = 'Hello'.\nWRITE lv_name.`,
    { output: "Hello", wrapped: false },
  ),
  run(
    "Traditional DATA (v754) → not wrapped",
    `DATA lv_name TYPE string.\nlv_name = 'Hello World'.\nWRITE: 'Hello,', lv_name, '!'.`,
    { output: "Hello,", wrapped: false },
    Version.v754,
  ),
]);

const passed = results.filter(Boolean).length;
_log(`\n${passed}/${results.length} tests passed\n`);
process.exit(passed === results.length ? 0 : 1);
