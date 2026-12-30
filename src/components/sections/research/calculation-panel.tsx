"use client";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import "./calculator.css";

interface CalculationPanelProps {
  children?: ReactNode;
  fields: {
    name: string;
    label: string;
    value: string;
    whole?: boolean;
    change: (value: string) => void;
  }[];
  reset: () => void;
  resetLabel: string;
  result: {
    name: string;
    label: string;
    value: string;
    details: { name: string; label: string; value: string }[];
    caution?: string;
  } | null;
  invalid: string;
  js: string;
}

export function CalculationPanel({
  children,
  fields,
  reset,
  resetLabel,
  result,
  invalid,
  js,
}: CalculationPanelProps) {
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  return (
    <>
      <div className="shift-panel" data-nosnippet="">
        <div className="shift-inputs">
          {fields.map((field) => (
            <label key={field.name} htmlFor={`model-${field.name}`}>
              {field.label}
              <input
                id={`model-${field.name}`}
                type="text"
                autoComplete="off"
                spellCheck={false}
                inputMode={field.whole ? "numeric" : "decimal"}
                maxLength={18}
                value={field.value}
                readOnly={!interactive}
                onChange={(event) => field.change(event.target.value)}
                aria-describedby={!result ? "model-error" : undefined}
              />
            </label>
          ))}
          <button
            type="button"
            className="text-action"
            disabled={!interactive}
            onClick={reset}
          >
            <RotateCcw aria-hidden />
            {resetLabel}
          </button>
        </div>
        <div className="shift-result" role="status" aria-atomic="true">
          {result ? (
            <>
              <span>{result.label}</span>
              <strong
                data-estimate={result.name}
                style={
                  {
                    "--estimate-length": Math.max(5, result.value.length),
                  } as CSSProperties
                }
              >
                {result.value}
              </strong>
              {children}
              <dl>
                {result.details.map(({ name, label, value }) => (
                  <div key={name}>
                    <dt>{label}</dt>
                    <dd data-estimate={name}>{value}</dd>
                  </div>
                ))}
              </dl>
              {result.caution && <p>{result.caution}</p>}
            </>
          ) : (
            <p id="model-error">{invalid}</p>
          )}
        </div>
      </div>
      <noscript>
        <p>{js}</p>
      </noscript>
    </>
  );
}
