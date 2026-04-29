"use client";
import { useEffect, useState, useCallback } from "react";
import { CheckCircle, XCircle, Loader2, AlertTriangle, Filter } from "lucide-react";

interface Absence {
  id: string;
  date: string;
  matiere: string;
  justifiee: boolean;
  justification: string | null;
  eleve: { id: string; nom: string; prenom: string; classe: { nom: string } };
}

export default function AbsencesPage() {
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "justifiee" | "non_justifiee">("all");
  const [justifyingId, setJustifyingId] = useState<string | null>(null);
  const [justificationText, setJustificationText] = useState("");

  const fetchAbsences = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/absences");
    const data = await res.json();
    setAbsences(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAbsences(); }, [fetchAbsences]);

  const justify = async (id: string) => {
    const res = await fetch(`/api/absences/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ justifiee: true, justification: justificationText || "Justifiée par l'administration" }),
    });
    if (res.ok) {
      setAbsences((prev) => prev.map((a) => a.id === id ? { ...a, justifiee: true, justification: justificationText } : a));
      setJustifyingId(null);
      setJustificationText("");
    }
  };

  const deleteAbsence = async (id: string) => {
    if (!confirm("Supprimer cette absence ?")) return;
    await fetch(`/api/absences/${id}`, { method: "DELETE" });
    setAbsences((prev) => prev.filter((a) => a.id !== id));
  };

  const filtered = absences.filter((a) => {
    if (filter === "justifiee") return a.justifiee;
    if (filter === "non_justifiee") return !a.justifiee;
    return true;
  });

  const total = absences.length;
  const nonJustifiees = absences.filter((a) => !a.justifiee).length;

  return (
    <div className="space-y-5 max-w-[1100px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gestion des absences</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} absence{total > 1 ? "s" : ""} au total · <span className="text-red-600 font-medium">{nonJustifiees} non justifiée{nonJustifiees > 1 ? "s" : ""}</span></p>
        </div>
        {nonJustifiees > 0 && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm font-medium">
            <AlertTriangle size={15} />{nonJustifiees} à traiter
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "non_justifiee", "justifiee"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === f ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            {f === "all" ? `Toutes (${total})` : f === "non_justifiee" ? `Non justifiées (${nonJustifiees})` : `Justifiées (${total - nonJustifiees})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <CheckCircle size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">Aucune absence{filter !== "all" ? " dans ce filtre" : ""}</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">ÉLÈVE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">CLASSE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">DATE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MATIÈRE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">STATUT</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">JUSTIFICATION</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((a) => (
                <tr key={a.id} className={`hover:bg-gray-50 ${!a.justifiee ? "bg-red-50/30" : ""}`}>
                  <td className="px-4 py-3 font-medium text-gray-800">{a.eleve.prenom} {a.eleve.nom}</td>
                  <td className="px-4 py-3"><span className="badge-blue">{a.eleve.classe.nom}</span></td>
                  <td className="px-4 py-3 text-gray-500">{a.date}</td>
                  <td className="px-4 py-3 text-gray-700">{a.matiere}</td>
                  <td className="px-4 py-3">
                    {a.justifiee ? (
                      <span className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle size={13} />Justifiée</span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 text-xs font-medium"><XCircle size={13} />Non justifiée</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-48 truncate">{a.justification ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {!a.justifiee && (
                        justifyingId === a.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={justificationText}
                              onChange={(e) => setJustificationText(e.target.value)}
                              placeholder="Motif..."
                              className="border border-gray-200 rounded-lg px-2 py-1 text-xs w-32 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <button onClick={() => justify(a.id)} className="bg-green-600 text-white text-xs px-2 py-1 rounded-lg hover:bg-green-700">OK</button>
                            <button onClick={() => setJustifyingId(null)} className="text-gray-400 text-xs px-2 py-1 rounded-lg hover:bg-gray-100">Annuler</button>
                          </div>
                        ) : (
                          <button onClick={() => setJustifyingId(a.id)} className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium transition-colors">
                            Justifier
                          </button>
                        )
                      )}
                      <button onClick={() => deleteAbsence(a.id)} className="text-xs bg-red-50 text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-100 transition-colors">×</button>
                    </div>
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
