"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";

export default function ParentNotesPage() {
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

  const appColor = (v: number) => v >= 14 ? "text-green-600" : v >= 10 ? "text-orange-500" : "text-red-600";

  const matieres: Record<string, any[]> = {};
  (enfant?.notes ?? []).forEach((n: any) => {
    if (!matieres[n.matiere]) matieres[n.matiere] = [];
    matieres[n.matiere].push(n);
  });

  return (
    <div className="space-y-5 max-w-[900px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Notes</h1>
          <p className="text-sm text-gray-500">{enfant?.notes?.length ?? 0} note{(enfant?.notes?.length ?? 0) > 1 ? "s" : ""}</p>
        </div>
        {enfants.length > 1 && (
          <select value={enfantFilter} onChange={e => setEnfantFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white">
            {enfants.map((e: any) => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
          </select>
        )}
      </div>

      {!enfant || enfant.notes.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">Aucune note disponible.</div>
      ) : (
        <div className="space-y-4">
          {/* Average */}
          <div className="card bg-violet-50 border-violet-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-violet-800">{enfant.prenom} {enfant.nom} — {enfant.classe}</p>
                <p className="text-xs text-violet-600 mt-0.5">Moyenne générale</p>
              </div>
              <p className={`text-4xl font-bold ${appColor(enfant.moyenne)}`}>{enfant.moyenne ?? "—"}</p>
            </div>
          </div>

          {/* Notes by subject */}
          {Object.entries(matieres).map(([matiere, ns]: [string, any[]]) => {
            const avg = (ns.reduce((s, n) => s + n.valeur, 0) / ns.length).toFixed(1);
            return (
              <div key={matiere} className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-800">{matiere}</h3>
                  <span className={`font-bold text-lg ${appColor(Number(avg))}`}>Moy: {avg}/20</span>
                </div>
                <div className="space-y-1.5">
                  {ns.map((n: any) => (
                    <div key={n.id} className="flex items-center gap-3 py-1.5 border-b border-gray-50 last:border-0">
                      <div className="flex-1">
                        <span className="text-sm text-gray-600 capitalize">{n.type}</span>
                        <span className="text-xs text-gray-400 ml-2">{n.date}</span>
                        {n.commentaire && <p className="text-xs text-blue-600 mt-0.5">"{n.commentaire}"</p>}
                      </div>
                      <span className={`font-bold ${appColor(n.valeur)}`}>{n.valeur}/{n.sur}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
