"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { Research } from "@/lib/research";
import { estimateCell, sampleCell } from "@/lib/throughput";
import { CalculationPanel } from "./calculation-panel";

const fields = ["shift", "a", "b", "c", "transfer", "yield"] as const;

interface ThroughputCalculatorProps {
  labels: Research["calc"];
  lang: string;
}

export function ThroughputCalculator({
  labels,
  lang,
}: ThroughputCalculatorProps) {
  const [values, setValues] = useState(sampleCell);
  const result = estimateCell(values);
  const format = new Intl.NumberFormat(lang, { maximumFractionDigits: 4 })
    .format;

  return (
    <section
      id="calculator"
      className="shift-tool tonal"
      aria-labelledby="estimate-title"
    >
      <div className="wrap section">
        <div className="shift-heading">
          <h2 id="estimate-title">{labels.title}</h2>
          <p>{labels.intro}</p>
        </div>
        <CalculationPanel
          fields={fields.map((name) => ({
            name,
            label: labels[name],
            value: values[name],
            change: (value) =>
              setValues((prev) => ({ ...prev, [name]: value })),
          }))}
          reset={() => setValues(sampleCell)}
          resetLabel={labels.reset}
          invalid={labels.invalid}
          js={labels.js}
          result={
            result && {
              name: "accepted",
              label: labels.result,
              value: format(result.accepted),
              details: [
                {
                  name: "slowest",
                  label: labels.slowest,
                  value: result.slowest.join(" + "),
                },
                {
                  name: "cycle",
                  label: labels.cycle,
                  value: format(result.cycle),
                },
                {
                  name: "cycles",
                  label: labels.starts,
                  value: format(result.cycles),
                },
              ],
            }
          }
        >
          {result && (
            <div className="cycle-bars" aria-hidden="true">
              {result.busy.map((work, i) => (
                <div key={i}>
                  {"ABC"[i]}
                  <div className="cycle-track">
                    <i style={{ width: work * 100 + "%" }} />
                    <b style={{ width: result.transfer * 100 + "%" }} />
                  </div>
                </div>
              ))}
              <div className="cycle-legend">
                {labels.legend.map((label) => (
                  <small key={label}>{label}</small>
                ))}
              </div>
            </div>
          )}
        </CalculationPanel>
        <div className="shift-notes">
          <p>{labels.formula}</p>
          <p>{labels.scope}</p>
        </div>
        <div className="shift-download">
          <p>{labels.workbookNote}</p>
          <a
            className="text-action"
            href="/tools/manufacturing-cell-planner.xlsx"
            download
          >
            <Download aria-hidden />
            {labels.workbook}
          </a>
        </div>
      </div>
    </section>
  );
}
