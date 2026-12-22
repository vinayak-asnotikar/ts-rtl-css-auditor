#!/usr/bin/env node
import { auditPath } from "./auditor.js";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const strict = args.includes("--strict");
const target = args.find((a) => !a.startsWith("--")) ?? ".";

try {
  const findings = auditPath(target);
  if (asJson) {
    console.log(JSON.stringify({ total: findings.length, findings }, null, 2));
  } else if (findings.length === 0) {
    console.log(`RTL Audit passed: 0 physical directional issues found in "${target}".`);
  } else {
    console.log(`Found ${findings.length} RTL directional issue(s) in "${target}":\n`);
    for (const f of findings) {
      console.log(`  ${f.file}:${f.line}:${f.column}  [${f.kind}]  "${f.match}" -> "${f.suggestion}"`);
    }
  }
  if (strict && findings.length > 0) {
    process.exit(1);
  }
} catch (err) {
  console.error("RTL Audit error:", err instanceof Error ? err.message : String(err));
  process.exit(2);
}
