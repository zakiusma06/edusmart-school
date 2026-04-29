"use client";
import clsx from "clsx";
import { ChevronRight } from "lucide-react";

interface Alert {
  id: number;
  type: "danger" | "warning" | "info";
  label: string;
  icon: string;
  link: string;
}

interface AlertBannerProps {
  alerts: Alert[];
}

const typeStyle = {
  danger: "bg-red-50 border-red-200 text-red-700",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-700",
  info: "bg-blue-50 border-blue-200 text-blue-700",
};

export default function AlertBanner({ alerts }: AlertBannerProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {alerts.map((a) => (
        <div key={a.id} className={clsx("border rounded-xl p-3 cursor-pointer hover:shadow-md transition-shadow flex items-center gap-3", typeStyle[a.type])}>
          <span className="text-xl">{a.icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-snug">{a.label}</p>
            <p className="text-xs opacity-70 mt-0.5">Voir détails →</p>
          </div>
          <ChevronRight size={14} className="opacity-50 shrink-0" />
        </div>
      ))}
    </div>
  );
}
