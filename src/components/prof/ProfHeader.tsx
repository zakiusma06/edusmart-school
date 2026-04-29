"use client";
import { Search, Bell, Globe, ChevronDown, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export default function ProfHeader() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-4">
      <div className="flex-1 max-w-md relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Rechercher un élève, une classe..." className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <button className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg">
          <Globe size={14} /><span>FR</span><ChevronDown size={12} />
        </button>
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">3</span>
        </button>
        <span className="hidden md:block text-xs text-gray-500 border-l border-gray-200 pl-3">Mercredi, 29 Avril 2026</span>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg transition-colors"
        >
          <LogOut size={14} />
          <span className="hidden sm:inline">Déconnexion</span>
        </button>
      </div>
    </header>
  );
}
