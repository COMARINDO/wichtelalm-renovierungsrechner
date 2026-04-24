import { cn } from "@/lib/utils";

export function Kpi({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warn" | "danger" | "ok";
}) {
  const toneClass = {
    default: "text-wichtel-900",
    warn: "text-amber-800",
    danger: "text-red-700",
    ok: "text-emerald-700",
  }[tone];
  return (
    <div className="card">
      <div className="card-body">
        <div className="section-title">{label}</div>
        <div className={cn("mt-1 text-2xl font-semibold", toneClass)}>{value}</div>
        {hint && <div className="mt-1 text-xs text-wichtel-600">{hint}</div>}
      </div>
    </div>
  );
}

export function KpiGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {children}
    </div>
  );
}
