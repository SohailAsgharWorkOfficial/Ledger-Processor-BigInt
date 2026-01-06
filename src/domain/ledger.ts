import {
  AccountStats,
  ComputedTransaction,
  Direction,
  GlobalStats,
  ParseResult,
  ParsedLedgerRow,
  SortDir,
  SortKey,
  Status,
  ValidationError,
} from "./types";

export const SAMPLE_DATASET = `2026-01-01T09:00:00Z|ACCT-100|CREDIT|900719925474099312345|OK
2026-01-01T09:01:00Z|ACCT-100|DEBIT|100000000000000000000|OK
2026-01-01T09:02:00Z|ACCT-200|CREDIT|500000000000000000000|REVERSED
2026-01-01T09:03:00Z|ACCT-300|DEBIT|250000000000000000000|OK
2026-01-01T09:04:00Z|ACCT-300|DEBIT|250000000000000000000|REVERSED
2026-01-01T09:05:00Z|ACCT-400|CREDIT|999999999999999999999999|FRAUD`;

const ISO_8601_BASIC =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function isValidIsoTimestamp(ts: string): { ok: true; ms: number } | { ok: false } {
  if (!ISO_8601_BASIC.test(ts)) return { ok: false };
  const ms = Date.parse(ts);
  if (Number.isNaN(ms)) return { ok: false };
  return { ok: true, ms };
}

function parseDirection(value: string): Direction | null {
  return value === "CREDIT" || value === "DEBIT" ? value : null;
}

function parseStatus(value: string): Status | null {
  return value === "OK" || value === "REVERSED" || value === "FRAUD" ? value : null;
}

function parsePositiveIntegerBigInt(value: string): bigint | null {
  if (!value) return null;
  if (!/^\d+$/.test(value)) return null;
  // "0" is allowed by your rules? It says "Positive integer string".
  // If you want strictly >0, uncomment below:
  // if (value === "0") return null;
  try {
    return BigInt(value);
  } catch {
    return null;
  }
}

export function computeEffectiveAmount(
  direction: Direction,
  amount: bigint,
  status: Status
): bigint {
  if (status === "FRAUD") return 0n;

  let base = direction === "CREDIT" ? amount : -amount;
  if (status === "REVERSED") base = -base;
  return base;
}

export function absBigInt(x: bigint): bigint {
  return x < 0n ? -x : x;
}

/**
 * Behavior choice for performance/UX:
 * - Blank/whitespace-only lines are ignored (NOT counted as invalid errors).
 *   This prevents user paste formatting from spamming Errors.
 */
export function parseLedgerText(input: string): ParseResult {
  const lines = input.split(/\r?\n/);

  const transactions: ComputedTransaction[] = [];
  const errors: ValidationError[] = [];

  // Stats (counts are numbers, allowed; balances are BigInt)
  const accounts: Record<string, AccountStats> = {};

  let okTotal = 0;
  let reversedTotal = 0;
  let fraudTotal = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) continue; // ignore blank lines by design

    const parts = trimmed.split("|");
    if (parts.length !== 5) {
      errors.push({ line: lineNo, raw, reason: "Incorrect number of fields (expected 5)" });
      continue;
    }

    const [timestamp, accountId, directionRaw, amountStr, statusRaw] = parts.map((p) => p.trim());

    const tsCheck = isValidIsoTimestamp(timestamp);
    if (!tsCheck.ok) {
      errors.push({ line: lineNo, raw, reason: "Invalid ISO 8601 timestamp" });
      continue;
    }

    if (!accountId) {
      errors.push({ line: lineNo, raw, reason: "AccountId is empty" });
      continue;
    }

    const direction = parseDirection(directionRaw);
    if (!direction) {
      errors.push({ line: lineNo, raw, reason: "Invalid direction (must be CREDIT or DEBIT)" });
      continue;
    }

    const amount = parsePositiveIntegerBigInt(amountStr);
    if (amount === null) {
      errors.push({
        line: lineNo,
        raw,
        reason: "Invalid amount (must be a positive integer string of digits)",
      });
      continue;
    }

    const status = parseStatus(statusRaw);
    if (!status) {
      errors.push({ line: lineNo, raw, reason: "Invalid status (must be OK, REVERSED, or FRAUD)" });
      continue;
    }

    // Build parsed model
    const parsed: ParsedLedgerRow = {
      line: lineNo,
      raw,
      timestamp,
      timestampMs: tsCheck.ms,
      accountId,
      direction,
      amountStr,
      amount,
      status,
    };

    // counts
    if (status === "OK") okTotal++;
    if (status === "REVERSED") reversedTotal++;
    if (status === "FRAUD") fraudTotal++;

    const eff = computeEffectiveAmount(direction, amount, status);

    const computed: ComputedTransaction = {
      ...parsed,
      effectiveAmount: eff,
      effectiveAmountStr: eff.toString(),
    };

    transactions.push(computed);

    // account aggregation
    const existing = accounts[accountId];
    if (!existing) {
      accounts[accountId] = {
        accountId,
        balance: eff, // eff already 0n for FRAUD
        balanceStr: eff.toString(),
        okCount: status === "OK" ? 1 : 0,
        reversedCount: status === "REVERSED" ? 1 : 0,
        fraudCount: status === "FRAUD" ? 1 : 0,
        totalCount: 1,
      };
    } else {
      existing.balance = existing.balance + eff;
      existing.balanceStr = existing.balance.toString();
      existing.okCount += status === "OK" ? 1 : 0;
      existing.reversedCount += status === "REVERSED" ? 1 : 0;
      existing.fraudCount += status === "FRAUD" ? 1 : 0;
      existing.totalCount += 1;
    }
  }

  const accountList = Object.values(accounts);

  const top5ByAbsBalance = accountList
    .slice()
    .sort((a, b) => {
      const aa = absBigInt(a.balance);
      const bb = absBigInt(b.balance);
      if (aa === bb) return a.accountId.localeCompare(b.accountId);
      return aa > bb ? -1 : 1;
    })
    .slice(0, 5);

  const global: GlobalStats = {
    okTotal,
    reversedTotal,
    fraudTotal,
    validTotal: transactions.length,
    invalidTotal: errors.length,
    lineTotal: lines.length,
  };

  return { transactions, errors, accounts, global, top5ByAbsBalance };
}

export function sortTransactions(
  rows: ComputedTransaction[],
  key: SortKey,
  dir: SortDir
): ComputedTransaction[] {
  const sign = dir === "asc" ? 1 : -1;

  return rows.slice().sort((a, b) => {
    if (key === "timestamp") {
      if (a.timestampMs === b.timestampMs) return sign * (a.line - b.line);
      return sign * (a.timestampMs - b.timestampMs);
    }

    if (key === "amount") {
      if (a.amount === b.amount) return sign * (a.line - b.line);
      return sign * (a.amount > b.amount ? 1 : -1);
    }

    // effectiveAmount sort (optional in requirements)
    if (a.effectiveAmount === b.effectiveAmount) return sign * (a.line - b.line);
    return sign * (a.effectiveAmount > b.effectiveAmount ? 1 : -1);
  });
}
