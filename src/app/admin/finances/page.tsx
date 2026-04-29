"use client";
import { useEffect, useState } from "react";
import { CheckCircle, Clock, AlertTriangle, Loader2, DollarSign } from "lucide-react";

interface Paiement {
  id: string;
  mois: string;
  montant: number;
  statut: string;
  datePaiement: string | null;
  eleve: { nom: string; prenom: string; classe: { nom: string } };
}

const statutConfig: Record<string, { label: string; color: string; icon: any }> = {
  payé: { label: "Payé", color: "text-green-600 bg-green-100", icon: CheckCircle },
  en_attente: { label: "En attente", color: "text-yellow-600 bg-yellow-100", icon: Clock },
  en_retard: { label: "En retard", color: "text-red-600 bg-red-100", icon: AlertTriangle },
};

export default function FinancesPage() {
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/paiements").then((r) => r.json()).then((d) => { setPaiements(d); setLoading(false); });
  }, []);

  const markPaye = async (id: string) => {
    setUpdating(id);
    const res = await fetch("/api/paiements", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, statut: "payé" }),
    });
    if (res.ok) {
      const today = new Date().toISOString().split("T")[0];
      setPaiements((prev) => prev.map((p) => p.id === id ? { ...p, statut: "payé", datePaiement: today } : p));
    }
    setUpdating(null);
  };

  const filtered = filter === "all" ? paiements : paiements.filter((p) => p.statut === filter);

  const totalPaye = paiements.filter((p) => p.statut === "payé").reduce((s, p) => s + p.montant, 0);
  const totalRetard = paiements.filter((p) => p.statut === "en_retard").reduce((s, p) => s + p.montant, 0);
  const totalAttente = paiements.filter((p) => p.statut === "en_attente").reduce((s, p) => s + p.montant, 0);

  return (
    <div className="space-y-5 max-w-[1100px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Finances & Paiements</h1>
        <p className="text-sm text-gray-500 mt-0.5">{paiements.length} paiements au total</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card bg-green-50 border-green-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-200 rounded-xl flex items-center justify-center"><DollarSign size={18} className="text-green-700" /></div>
            <div><p className="text-xs text-green-600 font-medium">Total encaissé</p><p className="text-2xl font-bold text-green-800">{(totalPaye / 1000).toFixed(0)}K DA</p></div>
          </div>
        </div>
        <div className="card bg-red-50 border-red-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-200 rounded-xl flex items-center justify-center"><AlertTriangle size={18} className="text-red-700" /></div>
            <div><p className="text-xs text-red-600 font-medium">En retard</p><p className="text-2xl font-bold text-red-700">{(totalRetard / 1000).toFixed(0)}K DA</p></div>
          </div>
        </div>
        <div className="card bg-yellow-50 border-yellow-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-200 rounded-xl flex items-center justify-center"><Clock size={18} className="text-yellow-700" /></div>
            <div><p className="text-xs text-yellow-600 font-medium">En attente</p><p className="text-2xl font-bold text-yellow-700">{(totalAttente / 1000).toFixed(0)}K DA</p></div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: "all", label: "Tous" },
          { key: "en_retard", label: "En retard" },
          { key: "en_attente", label: "En attente" },
          { key: "payé", label: "Payés" },
        ].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === f.key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">ÉLÈVE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">CLASSE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MOIS</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MONTANT</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">STATUT</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">DATE PAIEMENT</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((p) => {
                const cfg = statutConfig[p.statut];
                const Icon = cfg.icon;
                return (
                  <tr key={p.id} className={`hover:bg-gray-50 ${p.statut === "en_retard" ? "bg-red-50/20" : ""}`}>
                    <td className="px-4 py-3 font-medium text-gray-800">{p.eleve.prenom} {p.eleve.nom}</td>
                    <td className="px-4 py-3"><span className="badge-blue">{p.eleve.classe.nom}</span></td>
                    <td className="px-4 py-3 text-gray-600">{p.mois}</td>
                    <td className="px-4 py-3 font-bold text-gray-900">{p.montant.toLocaleString()} DA</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>
                        <Icon size={11} />{cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{p.datePaiement ?? "—"}</td>
                    <td className="px-4 py-3">
                      {p.statut !== "payé" && (
                        <button
                          onClick={() => markPaye(p.id)}
                          disabled={updating === p.id}
                          className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5"
                        >
                          {updating === p.id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                          Marquer payé
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
