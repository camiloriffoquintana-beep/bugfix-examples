# bugfix-examples

![CI](https://github.com/camiloriffoquintana-beep/bugfix-examples/actions/workflows/ci.yml/badge.svg)

Real-world bugfix scenarios in Python, JavaScript, and TypeScript. Each one follows a **test-driven workflow**: failing test → root cause analysis → fix → green tests.

## Bugfixes

| Bug | Language | Description |
|-----|----------|-------------|
| [Off-by-one pagination](python/off-by-one-pagination/BUGFIX.md) | Python | `total_pages` was wrong for exact multiples of `per_page` |
| [CSV date parser](python/csv-date-parser/BUGFIX.md) | Python | Non-breaking spaces from Excel broke date parsing |
| [Async race condition](javascript/async-race-condition/BUGFIX.md) | JavaScript | Concurrent fetch calls duplicated network requests |
| [Type narrowing null](typescript/type-narrowing-null/BUGFIX.md) | TypeScript | Missing null check crashed on users without an address |

## How I work

Every bugfix follows the same process:

1. **Reproduce** — Write a failing test that demonstrates the bug
2. **Diagnose** — Find the root cause (documented in each `BUGFIX.md`)
3. **Fix** — Minimal change that resolves the issue
4. **Verify** — All tests green, CI passes

What you get: a **PR with tests, the fix, and verification steps**.

## Run tests locally

**Python** (requires Python 3.9+ and pytest):
```bash
cd python/off-by-one-pagination && pytest tests/ -v
cd python/csv-date-parser && pytest tests/ -v
```

**JavaScript** (requires Node 20+):
```bash
cd javascript/async-race-condition && npm install && npm test
```

**TypeScript** (requires Node 20+):
```bash
cd typescript/type-narrowing-null && npm install && npm test
```

## License

MIT
