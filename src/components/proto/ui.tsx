import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ReactNode } from "react";

import { useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

export function Page({
  title,
  children,
  footer,
  overlay,
  root = false,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  overlay?: ReactNode;
  root?: boolean;
}) {
  const { pop } = useProto();
  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <header className="flex h-12 shrink-0 items-center border-b bg-card pr-24 pl-1">
        {!root && (
          <button
            type="button"
            aria-label="返回"
            onClick={pop}
            className="flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-muted"
          >
            <ChevronLeft className="size-5" />
          </button>
        )}
        <h1 className={cn("truncate font-display text-base font-semibold", root && "pl-3")}>{title}</h1>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {footer ? <div className="shrink-0 border-t bg-card p-3">{footer}</div> : null}
      {overlay}
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <button
        type="button"
        aria-label="关闭遮罩"
        className="absolute inset-0 bg-foreground/45"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label={title}
        className="relative max-h-[88%] overflow-y-auto rounded-t-3xl bg-card p-4 shadow-xl"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="关闭弹层"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const TOPIC_STYLE: Record<string, string> = {
  自然: "bg-chart-2/15 text-chart-2",
  动物: "bg-chart-4/20 text-chart-4",
  太空: "bg-chart-3/15 text-chart-3",
  历史: "bg-chart-1/15 text-chart-1",
  生活: "bg-chart-5/15 text-chart-5",
  科技: "bg-primary/15 text-primary",
  时事: "bg-seal/12 text-seal",
  AI: "bg-chart-3/15 text-chart-3",
  机器人: "bg-chart-5/15 text-chart-5",
};

export function Cover({ topic, className }: { topic: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-xl font-display text-xl font-bold",
        TOPIC_STYLE[topic] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {topic.slice(0, 1)}
    </div>
  );
}

export function Tag({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "primary" | "seal";
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium",
        tone === "muted" && "bg-muted text-muted-foreground",
        tone === "primary" && "bg-secondary text-secondary-foreground",
        tone === "seal" && "bg-seal/12 text-seal",
      )}
    >
      {children}
    </span>
  );
}

export function Bar({ value, tone = "primary" }: { value: number; tone?: "primary" | "seal" }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={cn("h-full rounded-full", tone === "primary" ? "bg-primary" : "bg-seal")}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border bg-card p-4", className)}>{children}</div>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mt-5 mb-2 flex items-center justify-between gap-2 px-4">
      <h2 className="font-display text-[15px] font-semibold">{children}</h2>
      {action}
    </div>
  );
}

export function Row({
  icon,
  label,
  hint,
  onClick,
}: {
  icon?: ReactNode;
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 border-b px-4 py-3.5 text-left last:border-b-0 hover:bg-muted/60"
    >
      {icon ? <span className="shrink-0 text-primary [&_svg]:size-5">{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{label}</span>
      {hint ? <span className="shrink-0 text-xs text-muted-foreground">{hint}</span> : null}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-6 py-12 text-center text-sm text-muted-foreground">{children}</p>;
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="min-w-0 flex-1 rounded-xl bg-muted px-3 py-2.5">
      <div className="font-display text-xl font-bold">{value}</div>
      <div className="truncate text-xs text-muted-foreground">{label}</div>
      {sub ? <div className="truncate text-[11px] text-primary">{sub}</div> : null}
    </div>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto px-4 pb-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          onClick={() => onChange(o)}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1 text-xs font-medium",
            o === value
              ? "border-primary bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:bg-muted",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
