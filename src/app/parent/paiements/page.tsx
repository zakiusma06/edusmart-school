"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, AlertTriangle } from "lucide-react";

export default function ParentPaiementsPage() {
  const { data: session } = useSession();
  const parentId = (session?.user as any)?.parentId;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enfantFilter, setEnfantFilter] = useState("");

  useEffect(() => {
    if (!parentId) return;
    fetch(`/api/dashboard/parent?parentId=${parentId}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, [parentId]);

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-violet-500" /></div>;

  const enfants = data?.enfants ?? [];
  const enfant = enfantFilter ? enfants.find((e: any) => e.id === enfantFilter) : enfants[0];
  const paiements = enfant?.paiements ?? [];
  const enRetard = paiements.filter((p: any) => p.statut === "en_retard").length;
  const totalPaye = paiements.filter((p: any) => p.statut === "payé").reduce((s: number, p: any) => s + p.montant, 0);

  return (
    <div className="space-y-5 max-w-[800px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Paiements</h1>
          <p className="text-sm text-gray-500">{paiements.length} mois · <span className="font-medium text-green-600">{totalPaye.toLocaleString()} DA payés</span></p>
        </div>
        {enfants.length > 1 && (
          <select value={enfantFilter} onChange={e => setEnfantFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white">
            {enfants.map((e: any) => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
          </select>
        )}
      </div>

      {enRetard > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-red-800">{enRetard} paiement{enRetard > 1 ? "s" : ""} en retard</p>
            <p className="text-sm text-red-600 mt-0.5">Veuillez régulariser votre situation auprès de l'administration.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {paiements.map((p: any) => (
          <div key={p.id} className={`rounded-xl p-4 ${p.statut === "payé" ? "bg-green-50 border border-green-100" : p.statut === "en_retard" ? "bg-red-50 border border-red-100" : "bg-yellow-50 border border-yellow-100"}`}>
            <p className="text-xs font-bold text-gray-700">{p.mois}</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{p.montant.toLocaleString()} DA</p>
            <span className={`text-xs font-semibold mt-1 inline-block ${p.statut === "payé" ? "text-green-600" : p.statut === "en_retard" ? "text-red-600" : "text-yellow-600"}`}>
              {p.statut === "payé" ? "✓ Payé" : p.statut === "en_retard" ? "⚠ En retard" : "En attente"}
            </span>
            {p.datePaiement && <p className="text-xs text-gray-400 mt-0.5">{p.datePaiement}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
