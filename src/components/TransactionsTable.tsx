
import { ComputedTransaction, SortDir, SortKey, Status } from "../domain/types";

type Props = {
  rows: ComputedTransaction[];
  sortKey: SortKey;
  sortDir: SortDir;
  onChangeSort: (key: SortKey) => void;

  statusFilter: "ALL" | Status;
  onChangeStatus: (v: "ALL" | Status) => void;

  accountQuery: string;
  onChangeAccountQuery: (v: string) => void;
};

export function TransactionsTable({
  rows,
  sortKey,
  sortDir,
  onChangeSort,
  statusFilter,
  onChangeStatus,
  accountQuery,
  onChangeAccountQuery,
}: Props) {
  return (
    <section className="panel">
      <h2>2) Transactions Table</h2>

      <div className="row wrap">
        <label>
          Status:
          <select
            value={statusFilter}
            onChange={(e) => onChangeStatus(e.target.value as any)}
          >
            <option value="ALL">ALL</option>
            <option value="OK">OK</option>
            <option value="REVERSED">REVERSED</option>
            <option value="FRAUD">FRAUD</option>
          </select>
        </label>

        <label>
          Account filter:
          <input
            value={accountQuery}
            onChange={(e) => onChangeAccountQuery(e.target.value)}
            placeholder="e.g., ACCT-1"
          />
        </label>

        <div className="spacer" />

        <div className="small">
          Sort: <b>{sortKey}</b> ({sortDir})
        </div>
      </div>

      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Line #</th>
              <th>
                <button className="thBtn" onClick={() => onChangeSort("timestamp")}>
                  Timestamp
                </button>
              </th>
              <th>Account</th>
              <th>Direction</th>
              <th>
                <button className="thBtn" onClick={() => onChangeSort("amount")}>
                  Amount
                </button>
              </th>
              <th>Status</th>
              <th>
                <button className="thBtn" onClick={() => onChangeSort("effectiveAmount")}>
                  Effective Signed Amount
                </button>
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((t) => (
              <tr key={`${t.line}-${t.accountId}`}>
                <td>{t.line}</td>
                <td>{t.timestamp}</td>
                <td>{t.accountId}</td>
                <td>{t.direction}</td>
                <td className="mono">{t.amountStr}</td>
                <td>{t.status}</td>
                <td className="mono">{t.effectiveAmountStr}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && <div className="empty">No transactions to show.</div>}
      </div>
    </section>
  );
}
