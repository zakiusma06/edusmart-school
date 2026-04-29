"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, AlertTriangle } from "lucide-react";

export default function ParentAbsencesPage() {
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
  const absences = enfant?.absences ?? [];
  const nonJust = absences.filter((a: any) => !a.justifiee).length;

  return (
    <div className="space-y-5 max-w-[800px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Absences</h1>
          <p className="text-sm text-gray-500">{absences.length} absence{absences.length > 1 ? "s" : ""}{nonJust > 0 ? <span className="text-red-600 font-medium"> · {nonJust} non justifiée{nonJust > 1 ? "s" : ""}</span> : ""}</p>
        </div>
        {enfants.length > 1 && (
          <select value={enfantFilter} onChange={e => setEnfantFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white">
            {enfants.map((e: any) => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
          </select>
        )}
      </div>

      {nonJust > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-red-800">{nonJust} absence{nonJust > 1 ? "s" : ""} non justifiée{nonJust > 1 ? "s" : ""}</p>
            <p className="text-sm text-red-600 mt-0.5">Veuillez contacter l'école pour régulariser la situation.</p>
          </div>
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        {absences.length === 0 ? (
          <div className="text-center py-16 text-gray-400">✓ Aucune absence enregistrée</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">DATE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MATIÈRE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">JUSTIFICATION</th>
                <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">STATUT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {absences.map((a: any) => (
                <tr key={a.id} className={`hover:bg-gray-50 ${!a.justifiee ? "bg-red-50/30" : ""}`}>
                  <td className="px-4 py-3 text-gray-700">{a.date}</td>
                  <td className="px-4 py-3 text-gray-600">{a.matiere}</td>
                  <td className="px-4 py-3 text-xs text-green-600">{a.justification ?? <span className="text-gray-400">—</span>}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={a.justifiee ? "badge-green" : "badge-red"}>{a.justifiee ? "Justifiée" : "Non justifiée"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
