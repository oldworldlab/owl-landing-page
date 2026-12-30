"use client";

import { Printer } from "lucide-react";

export function PrintGuide({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="text-action"
      onClick={() => window.print()}
    >
      <Printer aria-hidden />
      {label}
    </button>
  );
}
