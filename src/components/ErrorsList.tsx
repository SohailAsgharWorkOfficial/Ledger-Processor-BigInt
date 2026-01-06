import React from "react";
import { ValidationError } from "../domain/types";

export function ErrorsList({ errors }: { errors: ValidationError[] }) {
  return (
    <section className="panel">
      <h2>4) Errors</h2>
      {errors.length === 0 ? (
        <div className="empty">No invalid lines.</div>
      ) : (
        <ul className="errors">
          {errors.map((e) => (
            <li key={`${e.line}-${e.reason}`}>
              <b>Line {e.line}:</b> {e.reason}
              <div className="mono muted">{e.raw}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
