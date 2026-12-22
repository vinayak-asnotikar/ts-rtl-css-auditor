import fs from "node:fs";
import path from "node:path";

export interface AuditFinding {
  file: string;
  line: number;
  column: number;
  match: string;
  suggestion: string;
  kind: "tailwind" | "css";
}

interface Rule {
  kind: "tailwind" | "css";
  pattern: RegExp;
  suggest: (match: string) => string;
}

const RULES: Rule[] = [
  {
    kind: "tailwind",
    pattern: /\b(ml|mr|pl|pr)-([a-z0-9./[\]-]+)/g,
    suggest: (m) => {
      const map: Record<string, string> = { ml: "ms", mr: "me", pl: "ps", pr: "pe" };
      const [prefix, ...rest] = m.split("-");
      return `${map[prefix] ?? prefix}-${rest.join("-")}`;
    },
  },
  {
    kind: "tailwind",
    pattern: /\btext-(left|right)\b/g,
    suggest: (m) => (m === "text-left" ? "text-start" : "text-end"),
  },
  {
    kind: "tailwind",
    pattern: /\brounded-(l|r)(-[a-z0-9]+)?\b/g,
    suggest: (m) => m.replace("rounded-l", "rounded-s").replace("rounded-r", "rounded-e"),
  },
  {
    kind: "tailwind",
    pattern: /\bborder-(l|r)(-[a-z0-9]+)?\b/g,
    suggest: (m) => m.replace("border-l", "border-s").replace("border-r", "border-e"),
  },
  {
    kind: "css",
    pattern: /\b(margin|padding|border)-(left|right)\s*:/g,
    suggest: (m) =>
      m
        .replace("-left", "-inline-start")
        .replace("-right", "-inline-end"),
  },
  {
    kind: "css",
    pattern: /\btext-align\s*:\s*(left|right)\b/g,
    suggest: (m) => (m.includes("left") ? "text-align: start" : "text-align: end"),
  },
];

const SUPPORTED_EXTS = new Set([".css", ".scss", ".html", ".jsx", ".tsx"]);
const IGNORED_DIRS = new Set(["node_modules", ".git", ".next", "dist", "out", "build"]);

export function auditText(content: string, fileLabel: string): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((lineText, idx) => {
    if (lineText.includes("rtl-audit-ignore")) return;
    for (const rule of RULES) {
      rule.pattern.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = rule.pattern.exec(lineText)) !== null) {
        findings.push({
          file: fileLabel,
          line: idx + 1,
          column: m.index + 1,
          match: m[0],
          suggestion: rule.suggest(m[0]),
          kind: rule.kind,
        });
      }
    }
  });

  return findings;
}

export function collectFiles(targetPath: string): string[] {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return [targetPath];

  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) {
          walk(path.join(dir, entry.name));
        }
      } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
        out.push(path.join(dir, entry.name));
      }
    }
  };
  walk(targetPath);
  return out;
}

export function auditPath(targetPath: string): AuditFinding[] {
  const files = collectFiles(targetPath);
  const findings: AuditFinding[] = [];
  for (const file of files) {
    const text = fs.readFileSync(file, "utf-8");
    findings.push(...auditText(text, file));
  }
  return findings;
}
