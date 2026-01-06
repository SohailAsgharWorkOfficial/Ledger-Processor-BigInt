
import { AccountStats, GlobalStats } from "../domain/types";

type Props = {
  global: GlobalStats;
  accounts: AccountStats[];
  top5: AccountStats[];
};

export function AccountSummary({ global, accounts, top5 }: Props) {
  return (
    <section className="panel">
      <h2>3) Account Summary</h2>

      <div className="grid2">
        <div className="card">
          <h3>Global Totals</h3>
          <ul>
            <li>Valid transactions: <b>{global.validTotal}</b></li>
            <li>Invalid lines: <b>{global.invalidTotal}</b></li>
            <li>OK: <b>{global.okTotal}</b></li>
            <li>REVERSED: <b>{global.reversedTotal}</b></li>
            <li>FRAUD: <b>{global.fraudTotal}</b></li>
          </ul>
        </div>

        <div className="card">
          <h3>Top 5 Accounts by |Balance|</h3>
          {top5.length === 0 ? (
            <div className="empty">No accounts yet.</div>
          ) : (
            <ol>
              {top5.map((a) => (
                <li key={a.accountId}>
                  <span className="mono">{a.accountId}</span>{" "}
                  <span className="mono muted">balance:</span>{" "}
                  <span className="mono">{a.balanceStr}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Account</th>
              <th>Balance</th>
              <th>OK</th>
              <th>REVERSED</th>
              <th>FRAUD</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.accountId}>
                <td className="mono">{a.accountId}</td>
                <td className="mono">{a.balanceStr}</td>
                <td>{a.okCount}</td>
                <td>{a.reversedCount}</td>
                <td>{a.fraudCount}</td>
                <td>{a.totalCount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {accounts.length === 0 && <div className="empty">No accounts to show.</div>}
      </div>
    </section>
  );
}
