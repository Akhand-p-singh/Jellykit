"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export const inputCls =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500 dark:border-zinc-700 dark:bg-zinc-900";

export const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-xs font-medium transition ${
    active ? "border-violet-600 bg-violet-600 text-white" : "border-zinc-300 hover:border-violet-400 dark:border-zinc-700"
  }`;

export function Button({ variant = "primary", className = "", ...p }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  const v = variant === "primary"
    ? "bg-violet-600 text-white hover:bg-violet-500"
    : "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";
  return (
    <button type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${v} ${className}`}
      {...p} />
  );
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm font-medium">
        <span>{label}</span>
        {hint !== undefined && <span className="text-zinc-500">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function Range({ value, onChange, min, max, step = 1 }:
  { value: number; onChange: (v: number) => void; min: number; max: number; step?: number }) {
  return (
    <input type="range" className="w-full accent-violet-600" value={value} min={min} max={max} step={step}
      onChange={(e) => onChange(Number(e.target.value))} />
  );
}

export function Segmented<T extends string | number>({ options, value, onChange }:
  { options: { label: string; value: T; disabled?: boolean }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
      {options.map((o) => (
        <button key={String(o.value)} type="button" disabled={o.disabled} onClick={() => onChange(o.value)}
          className={`rounded-lg px-2 py-1.5 text-sm font-medium transition disabled:opacity-40 ${
            o.value === value ? "bg-white shadow-sm dark:bg-zinc-950" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 ${className}`}>
      {children}
    </div>
  );
}
