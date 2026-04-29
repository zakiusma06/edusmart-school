"use client";
import { useEffect, useState } from "react";
import { Loader2, Download, FileText, TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function BulletinsPage() {
  const [bulletins, setBulletins] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [classeFilter, setClasseFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/classes").then(r => r.json()).then(setClasses);
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = classeFilter ? `?classeId=${classeFilter}` : "";
    fetch(`/api/bulletins${q}`).then(r => r.json()).then(d => { setBulletins(d); setLoading(false); });
  }, [classeFilter]);

  const selectedBulletin = bulletins.find(b => b.eleveId === selected);

  const appColor = (avg: number | null) => {
    if (!avg) return "text-gray-400";
    if (avg >= 14) return "text-green-600";
    if (avg >= 10) return "text-orange-500";
    return "text-red-600";
  };

  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Bulletins scolaires</h1>
          <p className="text-sm text-gray-500">{bulletins.length} bulletin{bulletins.length > 1 ? "s" : ""} générés depuis les notes</p>
        </div>
        <select value={classeFilter} onChange={e => setClasseFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">Toutes les classes</option>
          {classes.map((c: any) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* List */}
        <div className="card p-0 overflow-hidden lg:col-span-1">
          {loading ? (
            <div className="flex justify-center h-40 items-center"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
          ) : (
            <div className="divide-y divide-gray-50">
              {bulletins.map(b => (
                <button key={b.eleveId} onClick={() => setSelected(b.eleveId)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${selected === b.eleveId ? "bg-blue-50 border-l-2 border-blue-600" : ""}`}>
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700 text-sm shrink-0">
                    {b.prenom.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{b.prenom} {b.nom}</p>
                    <p className="text-xs text-gray-400">{b.classe}</p>
                  </div>
                  <span className={`text-sm font-bold ${appColor(b.moyenneGenerale)}`}>
                    {b.moyenneGenerale ?? "—"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {!selectedBulletin ? (
            <div className="card flex flex-col items-center justify-center py-16 text-gray-400">
              <FileText size={40} className="mb-3 opacity-30" />
              <p className="font-medium">Sélectionnez un élève</p>
              <p className="text-sm mt-1">pour voir son bulletin</p>
            </div>
          ) : (
            <div className="card">
              {/* Header */}
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedBulletin.prenom} {selectedBulletin.nom}</h2>
                  <p className="text-sm text-gray-500">{selectedBulletin.classe} · Année 2025-2026</p>
                </div>
                <button className="btn-secondary text-sm flex items-center gap-2">
                  <Download size={14} />Exporter PDF
                </button>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className={`rounded-xl p-4 text-center ${selectedBulletin.moyenneGenerale >= 14 ? "bg-green-50" : selectedBulletin.moyenneGenerale >= 10 ? "bg-orange-50" : "bg-red-50"}`}>
                  <p className={`text-3xl font-bold ${appColor(selectedBulletin.moyenneGenerale)}`}>
                    {selectedBulletin.moyenneGenerale ?? "—"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Moyenne générale</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-xl font-bold text-gray-800">{selectedBulletin.appreciation}</p>
                  <p className="text-xs text-gray-500 mt-1">Appréciation</p>
                </div>
                <div className={`rounded-xl p-4 text-center ${selectedBulletin.absencesNonJustifiees > 0 ? "bg-red-50" : "bg-green-50"}`}>
                  <p className={`text-3xl font-bold ${selectedBulletin.absencesNonJustifiees > 0 ? "text-red-600" : "text-green-600"}`}>
                    {selectedBulletin.totalAbsences}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Absences ({selectedBulletin.absencesNonJustifiees} non just.)</p>
                </div>
              </div>

              {/* Matieres */}
              {selectedBulletin.matieres.length === 0 ? (
                <div className="text-center py-6 text-gray-400 text-sm">Aucune note disponible</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left text-xs text-gray-500 pb-2">Matière</th>
                      <th className="text-center text-xs text-gray-500 pb-2">Nb notes</th>
                      <th className="text-center text-xs text-gray-500 pb-2">Moyenne</th>
                      <th className="text-center text-xs text-gray-500 pb-2">Appréciation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedBulletin.matieres.sort((a: any, b: any) => b.moyenne - a.moyenne).map((m: any) => (
                      <tr key={m.matiere}>
                        <td className="py-2.5 font-medium text-gray-800">{m.matiere}</td>
                        <td className="py-2.5 text-center text-gray-500">{m.nbNotes}</td>
                        <td className="py-2.5 text-center">
                          <span className={`font-bold text-base ${appColor(m.moyenne)}`}>{m.moyenne}/20</span>
                        </td>
                        <td className="py-2.5 text-center">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${m.moyenne >= 14 ? "bg-green-100 text-green-700" : m.moyenne >= 10 ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"}`}>
                            {m.moyenne >= 16 ? "Excellent" : m.moyenne >= 14 ? "Très bien" : m.moyenne >= 12 ? "Bien" : m.moyenne >= 10 ? "Assez bien" : "Insuffisant"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
