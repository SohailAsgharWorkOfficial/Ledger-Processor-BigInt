

type Props = {
  value: string;
  onChange: (v: string) => void;
  onParse: () => void;
  onLoadSample: () => void;
};

export function InputPanel({ value, onChange, onParse, onLoadSample }: Props) {
  return (
    <section className="panel">
      <h2>1) Input Panel</h2>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste ledger text here..."
        rows={10}
      />

      <div className="row">
        <button onClick={onParse}>Parse</button>
        <button onClick={onLoadSample} className="secondary">Load Sample</button>
      </div>

      <p className="hint">
        Parsing runs on click to support 10,000+ lines without constant re-processing.
      </p>
    </section>
  );
}
