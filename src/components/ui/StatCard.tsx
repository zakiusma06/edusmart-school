"use client";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import clsx from "clsx";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  change?: string;
  color?: "blue" | "green" | "orange" | "red" | "purple";
  positive?: boolean;
}

const colorMap = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-green-50 text-green-600",
  orange: "bg-orange-50 text-orange-600",
  red: "bg-red-50 text-red-600",
  purple: "bg-purple-50 text-purple-600",
};

export default function StatCard({ icon: Icon, label, value, change, color = "blue", positive = true }: StatCardProps) {
  return (
    <div className="card flex items-start gap-4">
      <div className={clsx("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", colorMap[color])}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 font-medium mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {change && (
          <p className={clsx("text-xs mt-0.5 flex items-center gap-1", positive ? "text-green-600" : "text-red-500")}>
            {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {change}
          </p>
        )}
      </div>
    </div>
  );
}
