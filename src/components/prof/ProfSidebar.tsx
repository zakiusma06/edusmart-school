"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  LayoutDashboard, Users, FileText, Calendar, MessageSquare,
  ClipboardList, Clock, Megaphone, Brain, Settings, GraduationCap,
} from "lucide-react";

const nav = [
  { href: "/prof", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/prof/mes-classes", icon: Users, label: "Mes classes" },
  { href: "/prof/absences", icon: ClipboardList, label: "Absences" },
  { href: "/prof/notes", icon: FileText, label: "Notes & Évaluations" },
  { href: "/prof/devoirs", icon: FileText, label: "Devoirs" },
  { href: "/prof/cahier-journal", icon: Calendar, label: "Cahier journal" },
  { href: "/prof/emploi-du-temps", icon: Clock, label: "Emploi du temps" },
  { href: "/prof/convocations", icon: Megaphone, label: "Convocations" },
  { href: "/prof/documents", icon: FileText, label: "Documents" },
  { href: "/prof/communications", icon: MessageSquare, label: "Communications" },
  { href: "/prof/ia", icon: Brain, label: "Mon pilotage (IA)" },
  { href: "/prof/parametres", icon: Settings, label: "Paramètres" },
];

export default function ProfSidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-56 bg-emerald-800 min-h-screen flex flex-col shrink-0">
      <div className="p-4 border-b border-emerald-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <GraduationCap size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">EduSmart</p>
            <p className="text-emerald-300 text-xs mt-0.5">Professeur</p>
          </div>
        </div>
      </div>

      <div className="p-3 border-b border-emerald-700">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-bold">K</div>
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold truncate">M. Karim Z.</p>
            <p className="text-emerald-300 text-xs truncate">Mathématiques</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {nav.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} className={clsx(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              active ? "bg-white text-emerald-700 shadow-sm" : "text-emerald-100 hover:bg-emerald-700/50"
            )}>
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-emerald-700">
        <button className="w-full text-xs text-emerald-300 hover:text-white text-center transition-colors">
          💬 Besoin d'aide ?
        </button>
      </div>
    </aside>
  );
}
