"use client";

import React, { useEffect } from "react";
import clsx from "clsx";
import { Check, TriangleAlert, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Tone =
  | "blue"
  | "green"
  | "orange"
  | "red"
  | "indigo"
  | "purple"
  | "teal"
  | "pink"
  | "gray";

/* ------------------------------------------------------------------ */
/* Ícone em "squircle" — igual aos ícones do app Ajustes do iOS        */
/* ------------------------------------------------------------------ */
const TILE_SIZES = {
  sm: { box: "h-7 w-7 rounded-[8px]", icon: "h-4 w-4" },
  md: { box: "h-9 w-9 rounded-[10px]", icon: "h-[18px] w-[18px]" },
  lg: { box: "h-12 w-12 rounded-[14px]", icon: "h-6 w-6" },
} as const;

export function IconTile({
  icon: Icon,
  tone = "blue",
  size = "md",
  className,
}: {
  icon: LucideIcon;
  tone?: Tone;
  size?: keyof typeof TILE_SIZES;
  className?: string;
}) {
  const s = TILE_SIZES[size];
  return (
    <span
      aria-hidden
      className={clsx(
        "inline-grid shrink-0 place-items-center text-white",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_1px_2px_rgba(0,0,0,0.18)]",
        s.box,
        className
      )}
      style={{
        background: `linear-gradient(180deg, rgb(var(--ios-${tone}) / 0.82), rgb(var(--ios-${tone})))`,
      }}
    >
      <Icon className={s.icon} strokeWidth={1.9} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Superfícies                                                         */
/* ------------------------------------------------------------------ */
export function GlassCard({
  className,
  children,
  padded = true,
}: {
  className?: string;
  children: React.ReactNode;
  padded?: boolean;
}) {
  return (
    <section
      className={clsx(
        "glass animate-rise rounded-[28px]",
        padded && "p-5 sm:p-6",
        className
      )}
    >
      {children}
    </section>
  );
}

/** Lista agrupada (inset grouped) com divisórias finas. */
export function GroupedList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "glass animate-rise divide-y divide-sep overflow-hidden rounded-[24px]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  hint,
}: {
  children: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-[19px] font-semibold tracking-apple">{children}</h2>
      {hint && <p className="mt-1 text-[13px] leading-snug text-label-2">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Botão                                                               */
/* ------------------------------------------------------------------ */
type BtnVariant = "primary" | "success" | "dark" | "tinted" | "gray" | "danger";

// Mapa literal: o Tailwind só mantém classes que aparecem escritas por inteiro no código.
const BTN_VARIANT: Record<BtnVariant, string> = {
  primary: "btn-primary",
  success: "btn-success",
  dark: "btn-dark",
  tinted: "btn-tinted",
  gray: "btn-gray",
  danger: "btn-danger",
};

export function Button({
  variant = "primary",
  size = "md",
  block,
  icon: Icon,
  className,
  children,
  type = "button",
  ...props
}: {
  variant?: BtnVariant;
  size?: "sm" | "md";
  block?: boolean;
  icon?: LucideIcon;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={clsx(
        "btn",
        BTN_VARIANT[variant],
        size === "sm" && "btn-sm",
        block && "btn-block",
        className
      )}
      {...props}
    >
      {Icon && <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={2.2} />}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */
const BADGE: Record<string, string> = {
  green: "bg-ios-green/15 text-ink-green",
  orange: "bg-ios-orange/15 text-ink-orange",
  red: "bg-ios-red/15 text-ink-red",
  blue: "bg-ios-blue/15 text-ink-blue",
  gray: "bg-fill/15 text-label-2",
};

export function Badge({
  tone = "gray",
  children,
  className,
}: {
  tone?: "green" | "orange" | "red" | "blue" | "gray";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none",
        BADGE[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Campos                                                              */
/* ------------------------------------------------------------------ */
export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1.5 block px-1 text-[12px] font-medium text-label-2">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <span className="ios-switch">
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="ios-switch-track" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control com indicador deslizante                          */
/* ------------------------------------------------------------------ */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={clsx(
        "relative grid rounded-full bg-fill/15 p-[3px]",
        className
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden
        className="absolute bottom-[3px] top-[3px] rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.12),0_0_0_0.5px_rgba(0,0,0,0.04)] transition-transform duration-300 ease-[cubic-bezier(0.3,1.2,0.5,1)] dark:bg-[#636366]"
        style={{
          left: 3,
          width: `calc((100% - 6px) / ${options.length})`,
          transform: `translateX(${idx * 100}%)`,
        }}
      />
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={clsx(
            "relative z-10 rounded-full px-2 py-1.5 sm:px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/50",
            o.value === value ? "text-label" : "text-label-2 hover:text-label"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Métricas                                                            */
/* ------------------------------------------------------------------ */
export function StatCard({
  icon,
  tone,
  label,
  value,
  hint,
  valueClassName,
}: {
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <GlassCard className="flex flex-col gap-4">
      <div className="flex min-h-10 items-start gap-2.5">
        <IconTile icon={icon} tone={tone} size="sm" />
        <p className="pt-0.5 text-[13px] font-medium leading-tight text-label-2">{label}</p>
      </div>
      <div>
        <p
          className={clsx(
            "text-[34px] font-bold leading-none tracking-[-0.03em] tabular-nums",
            valueClassName
          )}
        >
          {value}
        </p>
        {hint && <p className="mt-2 text-[12px] text-label-2">{hint}</p>}
      </div>
    </GlassCard>
  );
}

export function ProgressRing({
  value,
  size = 128,
  stroke = 14,
  tone = "green",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: Tone;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, value));
  return (
    <div
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          style={{ stroke: `rgb(var(--ios-${tone}) / 0.18)` }}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          style={{
            stroke: `rgb(var(--ios-${tone}))`,
            transition: "stroke-dashoffset 0.9s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notificação flutuante (banner do iOS)                               */
/* ------------------------------------------------------------------ */
export function Toast({
  message,
  onClose,
  tone = "success",
}: {
  message: string | null;
  onClose: () => void;
  tone?: "success" | "warning";
}) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast glass-strong fixed left-1/2 top-[76px] z-[60] flex w-[min(92vw,460px)] items-start gap-3 rounded-[22px] p-3.5 pr-3"
    >
      <IconTile
        icon={tone === "warning" ? TriangleAlert : Check}
        tone={tone === "warning" ? "orange" : "green"}
        size="md"
      />
      <p className="flex-1 pt-1 text-[13.5px] font-medium leading-snug">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar notificação"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-fill/15 text-label-2 transition hover:bg-fill/25"
      >
        <X className="h-3.5 w-3.5" strokeWidth={2.5} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sheet (modal em folha, como no iOS)                                 */
/* ------------------------------------------------------------------ */
export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        className="animate-fade absolute inset-0 bg-black/30 backdrop-blur-[3px]"
      />
      <div className="animate-sheet glass-strong relative w-full max-w-xl rounded-t-[32px] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-[32px]">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-fill/30 sm:hidden" />
        <div className="mb-5 pr-10">
          <h2 className="text-[20px] font-semibold tracking-apple">{title}</h2>
          {subtitle && <p className="mt-1 text-[13px] text-label-2">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-5 top-5 grid h-8 w-8 place-items-center rounded-full bg-fill/15 text-label-2 transition hover:bg-fill/25"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Linha de lista com ícone, título e acessório à direita              */
/* ------------------------------------------------------------------ */
export function Row({
  icon,
  tone,
  title,
  subtitle,
  trailing,
  className,
}: {
  icon?: LucideIcon;
  tone?: Tone;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("flex flex-wrap items-center gap-3.5 px-4 py-3.5 sm:px-5", className)}>
      {icon && <IconTile icon={icon} tone={tone ?? "blue"} />}
      <div className="min-w-0 flex-1 basis-48">
        <p className="text-[15px] font-semibold leading-snug">{title}</p>
        {subtitle && (
          <p className="mt-0.5 text-[13px] leading-snug text-label-2">{subtitle}</p>
        )}
      </div>
      {trailing && <div className="flex flex-wrap items-center gap-2">{trailing}</div>}
    </div>
  );
}
