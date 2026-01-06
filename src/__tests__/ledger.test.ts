import { computeEffectiveAmount, parseLedgerText, sortTransactions } from "../domain/ledger";
import { ComputedTransaction } from "../domain/types";

describe("Ledger parser & computation", () => {
  test("Parser: valid line parses into correct structured object", () => {
    const input = "2026-01-05T10:00:00Z|ACCT-100|CREDIT|12345678901234567890|OK";
    const res = parseLedgerText(input);

    expect(res.errors).toHaveLength(0);
    expect(res.transactions).toHaveLength(1);

    const t = res.transactions[0];
    expect(t.timestamp).toBe("2026-01-05T10:00:00Z");
    expect(t.accountId).toBe("ACCT-100");
    expect(t.direction).toBe("CREDIT");
    expect(t.amountStr).toBe("12345678901234567890");
    expect(t.status).toBe("OK");
    expect(t.amount).toBe(BigInt("12345678901234567890"));
    expect(t.effectiveAmount).toBe(BigInt("12345678901234567890"));
    expect(t.effectiveAmountStr).toBe("12345678901234567890");
  });

  test("Validation: incorrect number of fields", () => {
    const res = parseLedgerText("2026-01-05T10:00:00Z|ACCT-100|CREDIT|999");
    expect(res.transactions).toHaveLength(0);
    expect(res.errors[0].reason).toMatch(/Incorrect number of fields/);
  });

  test("Validation: invalid timestamp", () => {
    const res = parseLedgerText("not-a-date|ACCT-100|CREDIT|999|OK");
    expect(res.transactions).toHaveLength(0);
    expect(res.errors[0].reason).toMatch(/Invalid ISO 8601 timestamp/);
  });

  test("Validation: invalid direction", () => {
    const res = parseLedgerText("2026-01-05T10:00:00Z|ACCT-100|PLUS|999|OK");
    expect(res.transactions).toHaveLength(0);
    expect(res.errors[0].reason).toMatch(/Invalid direction/);
  });

  test("Validation: invalid amount (non-digits / negative)", () => {
    const res1 = parseLedgerText("2026-01-05T10:00:00Z|ACCT-100|CREDIT|12a3|OK");
    expect(res1.transactions).toHaveLength(0);
    expect(res1.errors[0].reason).toMatch(/Invalid amount/);

    const res2 = parseLedgerText("2026-01-05T10:00:00Z|ACCT-100|CREDIT|-123|OK");
    expect(res2.transactions).toHaveLength(0);
    expect(res2.errors[0].reason).toMatch(/Invalid amount/);
  });

  test("Validation: invalid status", () => {
    const res = parseLedgerText("2026-01-05T10:00:00Z|ACCT-100|CREDIT|999|PENDING");
    expect(res.transactions).toHaveLength(0);
    expect(res.errors[0].reason).toMatch(/Invalid status/);
  });

  test("BigInt arithmetic: balances computed exactly beyond Number.MAX_SAFE_INTEGER", () => {
    const input = [
      "2026-01-01T00:00:00Z|ACCT-1|CREDIT|900719925474099312345|OK",
      "2026-01-01T00:00:01Z|ACCT-1|DEBIT|100000000000000000000|OK",
    ].join("\n");

    const res = parseLedgerText(input);
    const acct = res.accounts["ACCT-1"];

    const expected = BigInt("900719925474099312345") - BigInt("100000000000000000000");
    expect(acct.balance).toBe(expected);
    expect(acct.balanceStr).toBe(expected.toString());
  });

  test("Business rules: REVERSED flips sign for CREDIT and DEBIT", () => {
    // CREDIT reversed => negative
    expect(computeEffectiveAmount("CREDIT", 10n, "REVERSED")).toBe(-10n);
    // DEBIT reversed => positive
    expect(computeEffectiveAmount("DEBIT", 10n, "REVERSED")).toBe(10n);
  });

  test("Business rules: FRAUD does not affect balances but increments fraud counts", () => {
    const input = [
      "2026-01-01T00:00:00Z|ACCT-9|CREDIT|1000|OK",
      "2026-01-01T00:00:01Z|ACCT-9|CREDIT|999999999999999999999999|FRAUD",
    ].join("\n");

    const res = parseLedgerText(input);
    const acct = res.accounts["ACCT-9"];

    expect(acct.balanceStr).toBe("1000"); // fraud ignored
    expect(acct.fraudCount).toBe(1);
    expect(res.global.fraudTotal).toBe(1);

    // Effective amount for FRAUD line should be 0
    const fraudTx = res.transactions.find((t) => t.status === "FRAUD")!;
    expect(fraudTx.effectiveAmount).toBe(0n);
    expect(fraudTx.effectiveAmountStr).toBe("0");
  });

  test("Sorting: amount sorting uses numeric BigInt comparison (lexicographic would be wrong)", () => {
    const make = (line: number, amountStr: string): ComputedTransaction =>
      ({
        line,
        raw: "",
        timestamp: "2026-01-01T00:00:00Z",
        timestampMs: Date.parse("2026-01-01T00:00:00Z"),
        accountId: "A",
        direction: "CREDIT",
        amountStr,
        amount: BigInt(amountStr),
        status: "OK",
        effectiveAmount: BigInt(amountStr),
        effectiveAmountStr: amountStr,
      } as ComputedTransaction);

    // Lexicographic: "9" > "10" (wrong), numeric BigInt: 10 > 9 (correct)
    const rows = [make(1, "9"), make(2, "10")];
    const sortedDesc = sortTransactions(rows, "amount", "desc");
    expect(sortedDesc[0].amountStr).toBe("10");
  });
});
