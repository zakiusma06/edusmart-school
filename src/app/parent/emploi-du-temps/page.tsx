"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Dimanche"];
const COLORS = ["bg-blue-100 text-blue-800", "bg-emerald-100 text-emerald-800", "bg-purple-100 text-purple-800",
  "bg-orange-100 text-orange-800", "bg-pink-100 text-pink-800", "bg-teal-100 text-teal-800"];

export default function ParentEmploiDuTempsPage() {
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
  const cours = enfant?.cours ?? [];

  const colorMap: Record<string, string> = {};
  let ci = 0;
  cours.forEach((c: any) => { if (!colorMap[c.matiere]) colorMap[c.matiere] = COLORS[ci++ % COLORS.length]; });

  return (
    <div className="space-y-5 max-w-[1000px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Emploi du temps</h1>
          {enfant && <p className="text-sm text-gray-500">{enfant.prenom} {enfant.nom} — {enfant.classe}</p>}
        </div>
        {enfants.length > 1 && (
          <select value={enfantFilter} onChange={e => setEnfantFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white">
            {enfants.map((e: any) => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
          </select>
        )}
      </div>

      {cours.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          L'emploi du temps n'a pas encore été généré par l'administration.
        </div>
      ) : (
        <div className="space-y-4">
          {JOURS.map(jour => {
            const jourCours = cours.filter((c: any) => c.jour === jour).sort((a: any, b: any) => a.heureDebut.localeCompare(b.heureDebut));
            if (jourCours.length === 0) return null;
            return (
              <div key={jour}>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">{jour}</h2>
                <div className="flex gap-3 flex-wrap">
                  {jourCours.map((c: any) => (
                    <div key={c.id} className={`rounded-xl p-3 min-w-[150px] ${colorMap[c.matiere]}`}>
                      <p className="font-bold text-sm">{c.matiere}</p>
                      <p className="text-xs mt-1 opacity-75">{c.heureDebut} – {c.heureFin}</p>
                      {c.salle && <p className="text-xs opacity-60 mt-0.5">Salle {c.salle}</p>}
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
