"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  full?: boolean;
};

const base = [
  "inline-flex items-center justify-center gap-2",
  "px-3 py-2 rounded-xl text-sm font-semibold tracking-wide",
  "cursor-pointer select-none",
  "transition-all duration-150 ease-out",
  "hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-0",
  "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100",
].join(" ");

const variants: Record<Variant, string> = {
  primary: [
    // Distinctive background + border
    "bg-emerald-400 text-black shadow-soft",
    // Slight gradient feel using brightness and ring
    "hover:bg-accent hover:border-accent hover:brightness-110",
    "hover:shadow-[0_10px_28px_rgba(0,0,0,0.35)]",
    "active:brightness-105",
  ].join(" "),
  secondary: [
    "bg-slate-500 text-text shadow-soft/50",
    "hover:bg-panelSoft hover:border-border/80",
  ].join(" "),
  ghost: ["bg-transparent text-textSoft", "hover:text-text hover:bg-panelSoft"].join(" "),
  danger: [
    "bg-danger text-white border border-danger/80 shadow-soft",
    "hover:brightness-110 hover:shadow-[0_10px_28px_rgba(0,0,0,0.35)]",
  ].join(" "),
};

export function Button({
  variant = "secondary",
  full,
  className = "",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      {...props}
      type={type}
      className={`${base} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
    />
  );
}
