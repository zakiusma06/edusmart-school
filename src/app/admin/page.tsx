"use client";
import { useEffect, useState } from "react";
import {
  Users, TrendingDown, DollarSign, CreditCard, UserPlus, Plus,
  Megaphone, FileText, CalendarPlus, Brain, AlertTriangle, Clock,
  CheckCircle, Package, Loader2,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import SectionHeader from "@/components/ui/SectionHeader";

interface DashboardData {
  totalEleves: number;
  tauxAbsenteisme: string;
  absencesNonJustifiees: number;
  absencesAujourdhui: number;
  paiementsEnRetard: number;
  revenusTotal: number;
  inventaireBas: number;
  notesRecentes: any[];
  classes: any[];
  elevesArisque: any[];
  evenements: any[];
}

const quickActions = [
  { icon: UserPlus, label: "Ajouter élève", color: "bg-blue-600 hover:bg-blue-700", href: "/admin/eleves/nouveau" },
  { icon: Plus, label: "Ajouter paiement", color: "bg-green-600 hover:bg-green-700", href: "/admin/finances" },
  { icon: Megaphone, label: "Envoyer annonce", color: "bg-orange-500 hover:bg-orange-600", href: "#" },
  { icon: FileText, label: "Générer certificat", color: "bg-purple-600 hover:bg-purple-700", href: "#" },
  { icon: CalendarPlus, label: "Emploi du temps IA", color: "bg-teal-600 hover:bg-teal-700", href: "/admin/emploi-du-temps" },
];

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/admin")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={32} className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (!data) return <p className="text-red-500">Erreur de chargement.</p>;

  const alerts = [
    { show: data.paiementsEnRetard > 0, type: "danger", label: `${data.paiementsEnRetard} paiement${data.paiementsEnRetard > 1 ? "s" : ""} en retard`, icon: "💳", href: "/admin/finances" },
    { show: data.absencesNonJustifiees > 0, type: "warning", label: `${data.absencesNonJustifiees} absence${data.absencesNonJustifiees > 1 ? "s" : ""} non justifiée${data.absencesNonJustifiees > 1 ? "s" : ""}`, icon: "📋", href: "/admin/absences" },
    { show: data.absencesAujourdhui > 0, type: "warning", label: `${data.absencesAujourdhui} absent${data.absencesAujourdhui > 1 ? "s" : ""} aujourd'hui`, icon: "👤", href: "/admin/absences" },
    { show: data.inventaireBas > 0, type: "danger", label: `${data.inventaireBas} produit${data.inventaireBas > 1 ? "s" : ""} en stock bas`, icon: "📦", href: "/admin/inventaire" },
  ].filter((a) => a.show);

  const revenusChart = [
    { mois: "Jan", montant: 198000 },
    { mois: "Fév", montant: 215000 },
    { mois: "Mar", montant: 225000 },
    { mois: "Avr", montant: data.revenusTotal },
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm text-gray-500 mt-0.5">{new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <span className="badge-green flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold">
          <CheckCircle size={13} />Système opérationnel
        </span>
      </div>

      {/* Live Alerts */}
      {alerts.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {alerts.map((a, i) => (
            <a key={i} href={a.href} className={`border rounded-xl p-3 flex items-center gap-3 transition-shadow hover:shadow-md cursor-pointer ${a.type === "danger" ? "bg-red-50 border-red-200 text-red-700" : "bg-yellow-50 border-yellow-200 text-yellow-700"}`}>
              <span className="text-xl">{a.icon}</span>
              <p className="text-sm font-semibold leading-snug">{a.label}</p>
            </a>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center"><Users size={18} className="text-blue-600" /></div>
            <div><p className="text-xs text-gray-500">Élèves inscrits</p><p className="text-2xl font-bold">{data.totalEleves}</p></div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center"><TrendingDown size={18} className="text-orange-600" /></div>
            <div><p className="text-xs text-gray-500">Taux d'absentéisme</p><p className="text-2xl font-bold">{data.tauxAbsenteisme}%</p></div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center"><DollarSign size={18} className="text-green-600" /></div>
            <div><p className="text-xs text-gray-500">Revenus collectés</p><p className="text-2xl font-bold">{(data.revenusTotal / 1000).toFixed(0)}K DA</p></div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><CreditCard size={18} className="text-red-600" /></div>
            <div><p className="text-xs text-gray-500">Paiements en retard</p><p className="text-2xl font-bold text-red-600">{data.paiementsEnRetard}</p></div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <SectionHeader title="Actions rapides" />
        <div className="flex flex-wrap gap-3">
          {quickActions.map((a) => (
            <a key={a.label} href={a.href} className={`${a.color} text-white text-sm font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-sm`}>
              <a.icon size={16} />{a.label}
            </a>
          ))}
        </div>
      </div>

      {/* Charts + AI */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <div className="card lg:col-span-2">
          <SectionHeader title="Revenus — tendance" />
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={revenusChart}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [`${v.toLocaleString()} DA`, "Revenus"]} />
              <Area type="monotone" dataKey="montant" stroke="#3b82f6" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* IA Risk */}
        <div className="card border-l-4 border-purple-500">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Brain size={16} className="text-purple-600" />
            </div>
            <div>
              <h2 className="font-bold text-sm">IA — Élèves à risque</h2>
              <p className="text-xs text-purple-600">{data.elevesArisque.length} détecté{data.elevesArisque.length > 1 ? "s" : ""}</p>
            </div>
          </div>
          {data.elevesArisque.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-sm">Aucun élève à risque détecté ✓</div>
          ) : (
            <div className="space-y-2">
              {data.elevesArisque.map((e: any) => (
                <div key={e.id} className="bg-red-50 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-bold text-gray-800">{e.nom}</p>
                    {e.moyenne && <span className="badge-red">{e.moyenne}/20</span>}
                  </div>
                  <p className="text-xs text-gray-500">{e.classe}</p>
                  <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                    <AlertTriangle size={10} />{e.raison} · {e.absences} absence{e.absences > 1 ? "s" : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Classes */}
      <div className="card">
        <SectionHeader title="Classes" action="Voir toutes →" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {data.classes.map((c: any) => (
            <a key={c.id} href={`/admin/eleves?classeId=${c.id}`} className="bg-gray-50 hover:bg-blue-50 rounded-xl p-3 transition-colors group">
              <div className="flex items-center justify-between mb-1">
                <p className="font-bold text-sm group-hover:text-blue-700">{c.nom}</p>
                {c.absentsAujourdhui > 0 && <span className="badge-red text-xs">{c.absentsAujourdhui}</span>}
              </div>
              <p className="text-xs text-gray-400">{c.prof}</p>
              <p className="text-xs text-gray-500 mt-1">{c.totalEleves} élèves</p>
            </a>
          ))}
        </div>
      </div>

      {/* Notes récentes + Événements */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card">
          <SectionHeader title="Notes récentes" action="Voir toutes →" />
          <div className="space-y-2">
            {data.notesRecentes.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Aucune note récente</p>
            ) : (
              data.notesRecentes.map((n: any) => (
                <div key={n.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">{n.eleve.prenom} {n.eleve.nom}</p>
                    <p className="text-xs text-gray-500">{n.matiere} · {n.eleve.classe.nom} · {n.date}</p>
                  </div>
                  <span className={`text-lg font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>
                    {n.valeur}<span className="text-xs text-gray-400">/{n.sur}</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <SectionHeader title="Prochains événements" />
          <div className="space-y-2">
            {data.evenements.map((ev: any) => (
              <div key={ev.id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                <div className="w-9 h-9 bg-blue-200 rounded-lg flex items-center justify-center text-lg shrink-0">
                  {ev.type === "sortie" ? "🚌" : ev.type === "reunion" ? "👥" : ev.type === "examen" ? "📝" : "🎉"}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{ev.titre}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock size={10} />{new Date(ev.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
