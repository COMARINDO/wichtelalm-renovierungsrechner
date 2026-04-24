"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  DoorOpen,
  Wrench,
  SlidersHorizontal,
  AlertTriangle,
  Scale,
  Mountain,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/immobilie", label: "Immobilie", icon: Home },
  { href: "/raeume", label: "Räume", icon: DoorOpen },
  { href: "/massnahmen", label: "Maßnahmen", icon: Wrench },
  { href: "/angebote", label: "Angebote & Kalkulation", icon: FileText },
  { href: "/szenario", label: "Szenario-Rechner", icon: SlidersHorizontal },
  { href: "/flaggen", label: "Rote Flaggen", icon: AlertTriangle },
  { href: "/recht", label: "Rechtliche Lage", icon: Scale },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 shrink-0 border-r border-wichtel-100 bg-white/80 backdrop-blur-sm">
      <div className="sticky top-0 flex h-screen flex-col">
        <div className="flex items-center gap-2 border-b border-wichtel-100 px-5 py-4">
          <Mountain className="h-6 w-6 text-wichtel-600" />
          <div>
            <div className="font-semibold text-wichtel-900">Wichtelalm</div>
            <div className="text-xs text-wichtel-700">Renovierungsrechner</div>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 p-3">
          {items.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-wichtel-100 text-wichtel-900"
                    : "text-wichtel-800 hover:bg-wichtel-50"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-wichtel-100 p-4 text-xs text-wichtel-700">
          <div>Am Berg 12, 3184 Türnitz</div>
          <div className="text-wichtel-500">950 m Seehöhe · Baujahr 1990/92</div>
          <button
            type="button"
            className="mt-3 w-full rounded-md border border-wichtel-200 bg-white px-2 py-1.5 text-xs font-medium text-wichtel-800 hover:bg-wichtel-50"
            onClick={async () => {
              await fetch("/api/auth", { method: "DELETE" });
              window.location.href = "/login";
            }}
          >
            Abmelden
          </button>
        </div>
      </div>
    </aside>
  );
}
