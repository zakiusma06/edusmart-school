"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  LayoutDashboard, FileText, AlertCircle, CreditCard,
  Camera, MessageSquare, Bus, Clock, Users, Settings, GraduationCap,
} from "lucide-react";

const nav = [
  { href: "/parent", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/parent/mes-enfants", icon: Users, label: "Mes enfants" },
  { href: "/parent/notes", icon: FileText, label: "Notes" },
  { href: "/parent/absences", icon: AlertCircle, label: "Absences" },
  { href: "/parent/paiements", icon: CreditCard, label: "Paiements" },
  { href: "/parent/documents", icon: FileText, label: "Documents" },
  { href: "/parent/emploi-du-temps", icon: Clock, label: "Emploi du temps" },
  { href: "/parent/vie-scolaire", icon: Camera, label: "Vie scolaire" },
  { href: "/parent/communications", icon: MessageSquare, label: "Communications" },
  { href: "/parent/transport", icon: Bus, label: "Transport scolaire" },
  { href: "/parent/parametres", icon: Settings, label: "Paramètres" },
];

export default function ParentSidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-56 bg-violet-800 min-h-screen flex flex-col shrink-0">
      <div className="p-4 border-b border-violet-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-violet-500 rounded-lg flex items-center justify-center">
            <GraduationCap size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">EduSmart</p>
            <p className="text-violet-300 text-xs mt-0.5">Espace parent</p>
          </div>
        </div>
      </div>

      <div className="p-3 border-b border-violet-700">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-violet-600 rounded-full flex items-center justify-center text-white text-sm font-bold">S</div>
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold truncate">Mme. Sophie B.</p>
            <p className="text-violet-300 text-xs truncate">Parent · FE</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {nav.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} className={clsx(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              active ? "bg-white text-violet-700 shadow-sm" : "text-violet-100 hover:bg-violet-700/50"
            )}>
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-violet-700">
        <button className="w-full text-xs text-violet-300 hover:text-white text-center transition-colors">
          💬 Assistant école
        </button>
      </div>
    </aside>
  );
}
