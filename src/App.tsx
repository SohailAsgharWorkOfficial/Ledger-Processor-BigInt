import { useMemo, useState } from "react";
import "./styles.css";
import { InputPanel } from "./components/InputPanel";
import { TransactionsTable } from "./components/TransactionsTable";
import { AccountSummary } from "./components/AccountSummary";
import { ErrorsList } from "./components/ErrorsList";
import { parseLedgerText, SAMPLE_DATASET, sortTransactions } from "./domain/ledger";
import { SortDir, SortKey, Status } from "./domain/types";

export default function App() {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState(() => parseLedgerText(""));

  const [statusFilter, setStatusFilter] = useState<"ALL" | Status>("ALL");
  const [accountQuery, setAccountQuery] = useState("");

  const [sortKey, setSortKey] = useState<SortKey>("timestamp");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const onParse = () => setParsed(parseLedgerText(text));

  const onLoadSample = () => {
    setText(SAMPLE_DATASET);
    setParsed(parseLedgerText(SAMPLE_DATASET));
  };

  const filteredSortedRows = useMemo(() => {
    const q = accountQuery.trim().toLowerCase();

    const filtered = parsed.transactions.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (q && !t.accountId.toLowerCase().includes(q)) return false;
      return true;
    });

    return sortTransactions(filtered, sortKey, sortDir);
  }, [parsed.transactions, statusFilter, accountQuery, sortKey, sortDir]);

  const accountsList = useMemo(() => {
    return Object.values(parsed.accounts).slice().sort((a, b) => a.accountId.localeCompare(b.accountId));
  }, [parsed.accounts]);

  const changeSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>High-Precision Ledger Processor (BigInt)</h1>
        <div className="sub">
          React + TypeScript · Exact arithmetic with native BigInt · Invalid lines never crash
        </div>
      </header>

      <InputPanel value={text} onChange={setText} onParse={onParse} onLoadSample={onLoadSample} />

      <TransactionsTable
        rows={filteredSortedRows}
        sortKey={sortKey}
        sortDir={sortDir}
        onChangeSort={changeSort}
        statusFilter={statusFilter}
        onChangeStatus={setStatusFilter}
        accountQuery={accountQuery}
        onChangeAccountQuery={setAccountQuery}
      />

      <AccountSummary
        global={parsed.global}
        accounts={accountsList}
        top5={parsed.top5ByAbsBalance}
      />

      <ErrorsList errors={parsed.errors} />
    </div>
  );
}
