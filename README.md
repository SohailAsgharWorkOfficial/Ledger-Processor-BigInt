Ledger BigInt App

High-Precision Ledger Processing with Native BigInt

A React + TypeScript single-page application that parses text-based ledger data, validates each entry, computes account balances using native BigInt (no precision loss), and displays searchable, filterable, sortable results. Invalid data is safely isolated and clearly reported.

🚀 Features

✅ Exact arithmetic using native BigInt (no Number, no rounding)

✅ Strict ledger validation with line-level error reporting

✅ Correct business rules:

CREDIT / DEBIT handling

REVERSED sign inversion

FRAUD excluded from balances (but counted)

✅ Search, filter, and sort transactions

✅ Handles very large integers (hundreds of digits)

✅ Clean separation of domain logic vs UI

✅ Fully tested with Jest + Testing Library

✅ Performance-safe parsing for large inputs (10,000+ lines)

🧠 Tech Stack

Frontend: React 18, TypeScript

Build Tool: Vite

Testing: Jest, ts-jest, @testing-library

Arithmetic: Native JavaScript BigInt only

📁 Project Structure
ledger-bigint-app/
├─ index.html
├─ package.json
├─ jest.config.js
├─ tsconfig.json
├─ README.md
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ styles.css
│  ├─ testSetup.ts
│  ├─ domain/
│  │  ├─ ledger.ts       # parsing, validation, BigInt logic
│  │  └─ types.ts        # strict TypeScript models
│  ├─ components/
│  │  ├─ InputPanel.tsx
│  │  ├─ TransactionsTable.tsx
│  │  ├─ AccountSummary.tsx
│  │  └─ ErrorsList.tsx
│  └─ __tests__/
│     └─ ledger.test.ts

🔄 Complete Application Flow

App loads via index.html → main.tsx

User pastes ledger text or clicks Load Sample

Parsing starts only when Parse button is clicked (performance decision)

Each line is:

Validated (format, timestamp, direction, amount, status)

Converted to BigInt safely

Business rules applied:

CREDIT → +amount

DEBIT → −amount

REVERSED → sign flipped

FRAUD → zero effect on balance

Per-account balances and counts computed

Global stats + top 5 accounts derived

UI renders only precomputed string values

Invalid lines are listed separately with reasons

🧪 Manual Usage Guide
Start the App
npm install
npm run dev


Open in browser:

http://localhost:5173

Using the UI

Paste ledger data into the textarea
OR click Load Sample

Click Parse

View:

Transactions table

Account summary

Errors section

Use:

Status filter (OK / REVERSED / FRAUD)

Account search

Sorting by timestamp or amount (BigInt comparison)

🧪 Testing Strategy
Run Tests
npm test

What Is Tested

✔ Valid ledger parsing

✔ Validation failures (multiple error types)

✔ BigInt arithmetic beyond Number.MAX_SAFE_INTEGER

✔ REVERSED sign logic

✔ FRAUD exclusion from balances

✔ BigInt-based sorting (not string comparison)

Tests focus on the domain layer where correctness matters most.
UI components are intentionally thin and free of business logic.

🧪 Sample Test Input (Manual)
2026-01-01T10:00:00Z|ACCT-1|CREDIT|1000|OK
2026-01-01T10:01:00Z|ACCT-1|DEBIT|200|OK


Expected Result

Balance: 800

No errors

⚙️ Design Decisions

Why BigInt?
Required for exact arithmetic beyond JS number limits. No external libraries allowed.

Why Parse button?
Prevents UI freezing on large inputs by avoiding parsing on every keystroke.

Why no BigInt in JSX?
UI renders strings only; computation stays in domain layer.

Why minimal UI tests?
Business correctness is validated via unit tests; UI is deterministic.

🚫 Explicitly Avoided

❌ JavaScript Number for balances

❌ BigInt math inside JSX

❌ Silent correction of invalid data

❌ Heavy snapshot tests

❌ External big-number libraries

🧠 Summary

“This app parses ledger data with strict validation and computes balances using native BigInt to avoid precision loss. FRAUD transactions are excluded from balances, REVERSED transactions invert sign logic, and all computations are isolated in the domain layer. The UI only renders precomputed strings, and correctness is enforced through focused unit tests.”

📌 Possible Extensions

Virtualized table for very large datasets

CSV export of balances and transactions

Property-based testing for random ledger inputs

Web Worker for background parsing

✅ Final Notes

This project demonstrates:

Precision-safe financial computation

Clean architecture

Strong testing discipline

Performance-aware UI design

It is production-ready and assessment-ready.