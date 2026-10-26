import { useState } from "react";
import "./App.css";

const UNITS = {
  C: { name: "Celsius", symbol: "°C" },
  F: { name: "Fahrenheit", symbol: "°F" },
  K: { name: "Kelvin", symbol: "K" },
};

// absolute zero in each unit - nothing can be colder than this
const ABSOLUTE_ZERO = { C: -273.15, F: -459.67, K: 0 };

const PRESETS = [
  { label: "Freezing point", value: 0, unit: "C" },
  { label: "Room temp", value: 22, unit: "C" },
  { label: "Body temp", value: 37, unit: "C" },
  { label: "Boiling point", value: 100, unit: "C" },
];

function toCelsius(value, unit) {
  if (unit === "C") return value;
  if (unit === "F") return ((value - 32) * 5) / 9;
  return value - 273.15;
}

function fromCelsius(c, unit) {
  if (unit === "C") return c;
  if (unit === "F") return (c * 9) / 5 + 32;
  return c + 273.15;
}

function convert(value, from, to) {
  return fromCelsius(toCelsius(value, from), to);
}

function format(n) {
  // up to 2 decimals, no trailing zeros, no "-0"
  const rounded = Math.round(n * 100) / 100;
  return (Object.is(rounded, -0) ? 0 : rounded).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
}

function describe(c) {
  if (c <= 0) return { label: "Freezing", emoji: "🥶", tone: "freezing" };
  if (c < 15) return { label: "Cold", emoji: "❄️", tone: "cold" };
  if (c < 25) return { label: "Pleasant", emoji: "🌤️", tone: "mild" };
  if (c < 35) return { label: "Warm", emoji: "☀️", tone: "warm" };
  if (c < 100) return { label: "Hot", emoji: "🔥", tone: "hot" };
  return { label: "Boiling", emoji: "♨️", tone: "boiling" };
}

function App() {
  const [input, setInput] = useState("");
  const [from, setFrom] = useState("C");
  const [to, setTo] = useState("F");
  const [copied, setCopied] = useState(false);

  const trimmed = input.trim();
  const value = trimmed === "" ? null : Number(trimmed);
  const isNumber = value !== null && Number.isFinite(value);
  const belowZero = isNumber && value < ABSOLUTE_ZERO[from];

  let error = "";
  if (trimmed !== "" && !isNumber) error = "Please enter a valid number.";
  else if (belowZero)
    error = `That's below absolute zero (${ABSOLUTE_ZERO[from]}${UNITS[from].symbol}).`;

  const valid = isNumber && !belowZero;
  const result = valid ? convert(value, from, to) : null;
  const mood = valid ? describe(toCelsius(value, from)) : null;

  const handleFrom = (e) => {
    const next = e.target.value;
    setFrom(next);
    if (next === to) setTo(from); // never convert a unit to itself
  };

  const handleTo = (e) => {
    const next = e.target.value;
    setTo(next);
    if (next === from) setFrom(to);
  };

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
    if (valid) setInput(format(result).replace(/,/g, ""));
  };

  const handlePreset = (p) => {
    setInput(String(p.value));
    setFrom(p.unit);
    if (to === p.unit) setTo(p.unit === "C" ? "F" : "C");
  };

  const handleCopy = async () => {
    if (!valid) return;
    try {
      await navigator.clipboard.writeText(`${format(result)}${UNITS[to].symbol}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard not available */
    }
  };

  const handleSubmit = (e) => e.preventDefault();

  return (
    <main className={`page ${mood ? `tone-${mood.tone}` : ""}`}>
      <section className="card">
        <header className="card-header">
          <div className="logo" aria-hidden="true">🌡️</div>
          <h1>Temperature Converter</h1>
          <p className="subtitle">Celsius, Fahrenheit and Kelvin, converted instantly</p>
        </header>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field-label" htmlFor="temp">
            Temperature
          </label>
          <div className={`input-wrap ${error ? "has-error" : ""}`}>
            <input
              id="temp"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter a value, e.g. 25"
              aria-invalid={!!error}
              aria-describedby="temp-error"
            />
            <span className="unit-tag">{UNITS[from].symbol}</span>
          </div>
          <p id="temp-error" className="error" role="alert">
            {error}
          </p>

          <div className="selectors">
            <div className="select-group">
              <label className="field-label" htmlFor="from">From</label>
              <select id="from" value={from} onChange={handleFrom}>
                {Object.entries(UNITS).map(([k, u]) => (
                  <option key={k} value={k}>{u.name}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="swap"
              onClick={handleSwap}
              aria-label="Swap units"
              title="Swap units"
            >
              ⇄
            </button>

            <div className="select-group">
              <label className="field-label" htmlFor="to">To</label>
              <select id="to" value={to} onChange={handleTo}>
                {Object.entries(UNITS).map(([k, u]) => (
                  <option key={k} value={k}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
        </form>

        <div className="presets" aria-label="Quick values">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className="chip" onClick={() => handlePreset(p)}>
              {p.label}
            </button>
          ))}
        </div>

        <div className={`result ${valid ? "show" : ""}`} aria-live="polite">
          {valid ? (
            <>
              <div className="result-top">
                <span className="mood">{mood.emoji} {mood.label}</span>
                <button type="button" className="copy" onClick={handleCopy}>
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <p className="result-from">
                {format(value)}{UNITS[from].symbol} =
              </p>
              <p className="result-value">
                {format(result)}<span>{UNITS[to].symbol}</span>
              </p>

              <div className="all-units">
                {Object.keys(UNITS).map((k) => (
                  <div key={k} className="mini">
                    <span className="mini-label">{UNITS[k].name}</span>
                    <span className="mini-value">
                      {format(convert(value, from, k))}{UNITS[k].symbol}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="placeholder">Your result will appear here</p>
          )}
        </div>
      </section>

      <footer className="credit">
        Made by <strong>Naila Siddiq</strong>
      </footer>
    </main>
  );
}

export default App;
