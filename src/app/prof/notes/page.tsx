"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Plus } from "lucide-react";
import Link from "next/link";

export default function ProfNotesPage() {
  const { data: session } = useSession();
  const profId = (session?.user as any)?.profId;
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!profId) return;
    fetch(`/api/notes?profId=${profId}`)
      .then(r => r.json())
      .then(d => { setNotes(d); setLoading(false); });
  }, [profId]);

  const matieres = Array.from(new Set(notes.map(n => n.matiere)));
  const filtered = filter ? notes.filter(n => n.matiere === filter) : notes;
  const avg = filtered.length > 0 ? (filtered.reduce((s, n) => s + n.valeur, 0) / filtered.length).toFixed(1) : null;

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>;

  return (
    <div className="space-y-5 max-w-[900px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Notes & Évaluations</h1>
          <p className="text-sm text-gray-500">{notes.length} note{notes.length > 1 ? "s" : ""} saisie{notes.length > 1 ? "s" : ""}{avg ? ` · Moyenne classe : ${avg}/20` : ""}</p>
        </div>
        <div className="flex gap-2">
          <select value={filter} onChange={e => setFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
            <option value="">Toutes les matières</option>
            {matieres.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <Link href="/prof/notes/ajouter" className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5">
            <Plus size={15} />Ajouter
          </Link>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p>Aucune note enregistrée.</p>
            <Link href="/prof/notes/ajouter" className="mt-3 inline-block text-sm text-emerald-600 hover:underline">Ajouter une note →</Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">ÉLÈVE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">CLASSE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MATIÈRE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">TYPE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">DATE</th>
                <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">NOTE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((n: any) => (
                <tr key={n.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{n.eleve.prenom} {n.eleve.nom}</td>
                  <td className="px-4 py-3 text-gray-500">{n.eleve.classe?.nom}</td>
                  <td className="px-4 py-3 text-gray-600">{n.matiere}</td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{n.type}</td>
                  <td className="px-4 py-3 text-gray-500">{n.date}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>
                      {n.valeur}/{n.sur}
                    </span>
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
