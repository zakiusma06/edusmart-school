"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Dimanche"];
const COLORS = ["bg-emerald-100 text-emerald-800", "bg-blue-100 text-blue-800", "bg-purple-100 text-purple-800",
  "bg-orange-100 text-orange-800", "bg-pink-100 text-pink-800", "bg-teal-100 text-teal-800"];

export default function ProfEmploiDuTempsPage() {
  const { data: session } = useSession();
  const profId = (session?.user as any)?.profId;
  const [cours, setCours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profId) return;
    fetch(`/api/cours?profId=${profId}`)
      .then(r => r.json())
      .then(d => { setCours(d); setLoading(false); });
  }, [profId]);

  const colorMap: Record<string, string> = {};
  let ci = 0;
  cours.forEach(c => { if (!colorMap[c.matiere]) colorMap[c.matiere] = COLORS[ci++ % COLORS.length]; });

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>;

  return (
    <div className="space-y-5 max-w-[1100px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Mon emploi du temps</h1>
        <p className="text-sm text-gray-500">{cours.length} séance{cours.length > 1 ? "s" : ""} planifiée{cours.length > 1 ? "s" : ""}</p>
      </div>

      {cours.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p>Aucun cours planifié. L'emploi du temps n'a pas encore été généré.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {JOURS.map(jour => {
            const jourCours = cours.filter(c => c.jour === jour).sort((a, b) => a.heureDebut.localeCompare(b.heureDebut));
            if (jourCours.length === 0) return null;
            return (
              <div key={jour}>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">{jour}</h2>
                <div className="flex gap-3 flex-wrap">
                  {jourCours.map(c => (
                    <div key={c.id} className={`rounded-xl p-3 min-w-[160px] ${colorMap[c.matiere]}`}>
                      <p className="font-bold text-sm">{c.matiere}</p>
                      <p className="text-xs font-medium mt-0.5">{c.classe.nom}</p>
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
