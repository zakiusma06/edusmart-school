"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  LayoutDashboard, Users, GraduationCap, DollarSign, Calendar,
  FileText, Package, Bus, Camera, Megaphone, Settings,
  Brain, ChevronRight, GraduationCap as Logo,
} from "lucide-react";

const nav = [
  { href: "/admin", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/admin/eleves", icon: GraduationCap, label: "Élèves" },
  { href: "/admin/personnel", icon: Users, label: "Personnel" },
  { href: "/admin/classes", icon: Calendar, label: "Classes" },
  { href: "/admin/absences", icon: FileText, label: "Absences" },
  { href: "/admin/finances", icon: DollarSign, label: "Finances" },
  { href: "/admin/paiements", icon: DollarSign, label: "Paiements" },
  { href: "/admin/bulletins", icon: FileText, label: "Bulletins" },
  { href: "/admin/emploi-du-temps", icon: Calendar, label: "Emploi du temps" },
  { href: "/admin/inventaire", icon: Package, label: "Inventaire" },
  { href: "/admin/transport", icon: Bus, label: "Transport" },
  { href: "/admin/vie-scolaire", icon: Camera, label: "Vie scolaire" },
  { href: "/admin/communications", icon: Megaphone, label: "Communications" },
  { href: "/admin/recrutement", icon: Brain, label: "Recrutement (IA)" },
  { href: "/admin/parametres", icon: Settings, label: "Paramètres" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-blue-800 min-h-screen flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-4 border-b border-blue-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Logo size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">EduSmart</p>
            <p className="text-blue-300 text-xs mt-0.5">Admin</p>
          </div>
        </div>
      </div>

      {/* Profile */}
      <div className="p-3 border-b border-blue-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">A</div>
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold truncate">Admin</p>
            <p className="text-blue-300 text-xs truncate">Directeur</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {nav.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} className={clsx("sidebar-link", active ? "sidebar-link-active" : "sidebar-link-inactive")}>
              <Icon size={15} />
              <span className="text-xs">{label}</span>
              {active && <ChevronRight size={12} className="ml-auto text-blue-400" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-blue-700">
        <button className="w-full text-xs text-blue-300 hover:text-white text-center transition-colors">
          💬 Besoin d'aide ?
        </button>
      </div>
    </aside>
  );
}
