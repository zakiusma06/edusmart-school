"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, TrendingUp, AlertTriangle, CreditCard, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function MesEnfantsPage() {
  const { data: session } = useSession();
  const parentId = (session?.user as any)?.parentId;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!parentId) return;
    fetch(`/api/dashboard/parent?parentId=${parentId}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, [parentId]);

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-violet-500" /></div>;
  const enfants = data?.enfants ?? [];

  return (
    <div className="space-y-5 max-w-[900px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Mes enfants</h1>
        <p className="text-sm text-gray-500">{enfants.length} enfant{enfants.length > 1 ? "s" : ""} inscrit{enfants.length > 1 ? "s" : ""}</p>
      </div>

      {enfants.map((e: any) => {
        const absNj = e.absences?.filter((a: any) => !a.justifiee).length ?? 0;
        return (
          <div key={e.id} className="card space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center text-violet-700 font-bold text-xl">{e.prenom[0]}</div>
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">{e.prenom} {e.nom}</h2>
                  <p className="text-sm text-gray-500">{e.classe}</p>
                </div>
              </div>
              <span className={e.presenceAujourdhui ? "badge-green" : "badge-red"}>
                {e.presenceAujourdhui ? "Présent(e) auj." : "Absent(e) auj."}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <p className={`text-2xl font-bold ${e.moyenne >= 14 ? "text-green-600" : e.moyenne >= 10 ? "text-orange-500" : e.moyenne ? "text-red-600" : "text-gray-400"}`}>
                  {e.moyenne ?? "—"}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Moyenne</p>
              </div>
              <div className={`rounded-xl p-3 text-center ${absNj > 0 ? "bg-red-50" : "bg-green-50"}`}>
                <p className={`text-2xl font-bold ${absNj > 0 ? "text-red-600" : "text-green-600"}`}>{e.absences?.length ?? 0}</p>
                <p className="text-xs text-gray-500 mt-0.5">{absNj > 0 ? `${absNj} non just.` : "Absences"}</p>
              </div>
              <div className={`rounded-xl p-3 text-center ${e.paiementEnRetard > 0 ? "bg-red-50" : "bg-green-50"}`}>
                <p className={`text-2xl font-bold ${e.paiementEnRetard > 0 ? "text-red-600" : "text-green-600"}`}>
                  {e.paiementEnRetard > 0 ? e.paiementEnRetard : "✓"}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{e.paiementEnRetard > 0 ? "Retard(s)" : "Paiements OK"}</p>
              </div>
            </div>

            <div className="pt-1">
              <h3 className="text-xs font-semibold text-gray-500 mb-2">Dernières notes</h3>
              {e.notes?.length === 0 ? <p className="text-xs text-gray-400">Aucune note</p> : (
                <div className="flex gap-2 flex-wrap">
                  {e.notes?.slice(0, 5).map((n: any) => (
                    <div key={n.id} className="bg-gray-50 rounded-lg px-2.5 py-1.5 text-xs">
                      <span className="text-gray-500">{n.matiere} · </span>
                      <span className={`font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>{n.valeur}/{n.sur}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
