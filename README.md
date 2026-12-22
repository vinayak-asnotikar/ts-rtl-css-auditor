# ts-rtl-css-auditor

A zero-runtime-dependency **TypeScript** CLI tool that scans `.css`, `.html`, `.jsx`, and `.tsx` files for physical directional styles (`ml-4`, `pr-6`, `text-left`, `margin-left`, `border-right`) and suggests RTL-safe logical equivalents (`ms-4`, `pe-6`, `text-start`, `margin-inline-start`, `border-inline-end`).

Built for bilingual English/Arabic web teams shipping clean RTL layouts without manual regex hunts.

## Quick Start
```bash
npm install
npm run build

# Scan the included sample file
node dist/cli.js examples

# Scan your own project folder with JSON output (CI friendly)
node dist/cli.js ./src --json --strict

# Run unit tests
npm test
```

## Rules Checked
- **Tailwind Utilities:** `ml-*` -> `ms-*`, `mr-*` -> `me-*`, `pl-*` -> `ps-*`, `pr-*` -> `pe-*`, `left-*` -> `start-*`, `right-*` -> `end-*`, `text-left` -> `text-start`, `text-right` -> `text-end`, `rounded-l-*` -> `rounded-s-*`, `rounded-r-*` -> `rounded-e-*`, `border-l` -> `border-s`, `border-r` -> `border-e`
- **Raw CSS Properties:** `margin-left`, `margin-right`, `padding-left`, `padding-right`, `border-left`, `border-right`, `text-align: left|right`
