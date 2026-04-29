"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function ProfAbsencesPage() {
  const { data: session } = useSession();
  const profId = (session?.user as any)?.profId;
  const [absences, setAbsences] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [classeFilter, setClasseFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profId) return;
    fetch(`/api/cours?profId=${profId}`)
      .then(r => r.json())
      .then(cours => {
        const map: Record<string, any> = {};
        cours.forEach((c: any) => { if (!map[c.classeId]) map[c.classeId] = c.classe; });
        setClasses(Object.values(map));
      });
  }, [profId]);

  useEffect(() => {
    if (!profId) return;
    const q = classeFilter ? `?classeId=${classeFilter}` : "";
    fetch(`/api/absences${q}`)
      .then(r => r.json())
      .then(d => { setAbsences(d); setLoading(false); });
  }, [profId, classeFilter]);

  const nonJustifiees = absences.filter(a => !a.justifiee).length;

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>;

  return (
    <div className="space-y-5 max-w-[900px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Absences</h1>
          <p className="text-sm text-gray-500">{absences.length} absence{absences.length > 1 ? "s" : ""} · <span className={nonJustifiees > 0 ? "text-red-600 font-medium" : ""}>{nonJustifiees} non justifiée{nonJustifiees > 1 ? "s" : ""}</span></p>
        </div>
        <div className="flex gap-2">
          <select value={classeFilter} onChange={e => setClasseFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
            <option value="">Toutes les classes</option>
            {classes.map((c: any) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
          <Link href="/prof/appel" className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl">
            + Faire l'appel
          </Link>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {absences.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <CheckCircle size={36} className="mb-2 text-green-400" />
            <p className="font-medium">Aucune absence enregistrée</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">ÉLÈVE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">CLASSE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MATIÈRE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">DATE</th>
                <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">STATUT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {absences.map((a: any) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{a.eleve.prenom} {a.eleve.nom}</td>
                  <td className="px-4 py-3 text-gray-500">{a.eleve.classe?.nom}</td>
                  <td className="px-4 py-3 text-gray-600">{a.matiere}</td>
                  <td className="px-4 py-3 text-gray-500">{a.date}</td>
                  <td className="px-4 py-3 text-center">
                    {a.justifiee ? (
                      <span className="badge-green">Justifiée</span>
                    ) : (
                      <span className="badge-red flex items-center justify-center gap-1"><AlertTriangle size={11} />Non justifiée</span>
                    )}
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
