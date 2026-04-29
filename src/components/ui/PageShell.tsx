"use client";
import { LucideIcon, Construction } from "lucide-react";

interface PageShellProps {
  title: string;
  subtitle?: string;
  icon?: string;
  children?: React.ReactNode;
}

export function PageShell({ title, subtitle, icon = "🔧", children }: PageShellProps) {
  return (
    <div className="space-y-4 max-w-[1100px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function ComingSoon({ title, subtitle, icon = "🚧" }: { title: string; subtitle?: string; icon?: string }) {
  return (
    <div className="space-y-4 max-w-[1100px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="card flex flex-col items-center justify-center py-20 text-center">
        <span className="text-5xl mb-4">{icon}</span>
        <h2 className="text-lg font-bold text-gray-700 mb-2">Module en développement</h2>
        <p className="text-sm text-gray-400 max-w-sm">
          Cette fonctionnalité sera disponible dans la prochaine version d'EduSmart.
        </p>
        <span className="mt-6 inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-4 py-2 rounded-full border border-blue-200">
          <Construction size={13} />Bientôt disponible
        </span>
      </div>
    </div>
  );
}
