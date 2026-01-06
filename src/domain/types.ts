export type Direction = "CREDIT" | "DEBIT";
export type Status = "OK" | "REVERSED" | "FRAUD";

export interface ParsedLedgerRow {
  line: number;                // 1-based
  raw: string;                 // original line
  timestamp: string;           // as provided
  timestampMs: number;         // for sorting by time only
  accountId: string;
  direction: Direction;
  amountStr: string;           // original amount string
  amount: bigint;              // parsed BigInt for comparisons / computation
  status: Status;
}

export interface ComputedTransaction extends ParsedLedgerRow {
  effectiveAmount: bigint;     // BigInt (0n for FRAUD)
  effectiveAmountStr: string;  // precomputed string for rendering
}

export interface ValidationError {
  line: number;
  reason: string;
  raw: string;
}

export interface AccountStats {
  accountId: string;
  balance: bigint;
  balanceStr: string;
  okCount: number;
  reversedCount: number;
  fraudCount: number;
  totalCount: number;
}

export interface GlobalStats {
  okTotal: number;
  reversedTotal: number;
  fraudTotal: number;
  validTotal: number;
  invalidTotal: number;
  lineTotal: number; // includes blank lines if you decide; see ledger.ts behavior
}

export interface ParseResult {
  transactions: ComputedTransaction[];
  errors: ValidationError[];
  accounts: Record<string, AccountStats>;
  global: GlobalStats;
  top5ByAbsBalance: AccountStats[];
}

export type SortKey = "timestamp" | "amount" | "effectiveAmount";
export type SortDir = "asc" | "desc";
