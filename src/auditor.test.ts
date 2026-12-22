import assert from "node:assert/strict";
import test from "node:test";
import { auditText } from "./auditor.js";

test("detects Tailwind and raw CSS physical directional styles", () => {
  const sample = `
    <div className="ml-4 pr-6 text-left rounded-l-lg border-r-2">
      Hello
    </div>
    <style>
      .box { margin-left: 12px; text-align: right; }
    </style>
  `;
  const findings = auditText(sample, "Demo.tsx");
  const suggestions = findings.map((f) => f.suggestion);
  assert.ok(suggestions.includes("ms-4"));
  assert.ok(suggestions.includes("pe-6"));
  assert.ok(suggestions.includes("text-start"));
  assert.ok(suggestions.includes("rounded-s-lg"));
  assert.ok(suggestions.includes("border-e-2"));
  assert.ok(suggestions.includes("margin-inline-start:"));
  assert.ok(suggestions.includes("text-align: end"));
});

test("respects inline ignore directive", () => {
  const sample = `<div className="ml-4"> {/* rtl-audit-ignore */} </div>`;
  assert.equal(auditText(sample, "Ignored.tsx").length, 0);
});
