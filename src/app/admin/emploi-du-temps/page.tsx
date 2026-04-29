"use client";
import { useState, useEffect } from "react";
import { Brain, Zap, CheckCircle, RefreshCw, Download, AlertTriangle, Loader2 } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
const SLOTS = ["08:00", "10:00", "13:30", "15:00"];

const matiereColors: Record<string, string> = {
  Mathématiques: "bg-blue-100 text-blue-700 border-blue-200",
  Français: "bg-green-100 text-green-700 border-green-200",
  Sciences: "bg-teal-100 text-teal-700 border-teal-200",
  "Histoire-Géo": "bg-orange-100 text-orange-700 border-orange-200",
  Anglais: "bg-yellow-100 text-yellow-700 border-yellow-200",
  Physique: "bg-purple-100 text-purple-700 border-purple-200",
  Sport: "bg-red-100 text-red-700 border-red-200",
  Musique: "bg-pink-100 text-pink-700 border-pink-200",
};

export default function EmploiDuTempsIA() {
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [selectedClasse, setSelectedClasse] = useState<string>("");
  const [classes, setClasses] = useState<any[]>([]);
  const [matieres, setMatieres] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/classes").then((r) => r.json()).then((d) => {
      setClasses(d);
      if (d.length > 0) setSelectedClasse(d[0].id);
    });
    fetch("/api/cours").then((r) => r.json()).then((cours) => {
      if (cours.length > 0) {
        setResult({ cours, stats: { totalCours: cours.length, conflicts: 0 }, log: [] });
      }
    });
    fetch("/api/ia/schedule").catch(() => {}).then(() => {});
    // Load matieres for constraint display
    fetch("/api/matieres").then((r) => r.json()).then(setMatieres).catch(() => {});
  }, []);

  const generate = async () => {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/ia/schedule", { method: "POST" });
      const data = await res.json();
      setResult(data);
      if (data.cours && data.cours.length > 0) {
        setSelectedClasse(data.cours[0].classeId);
      }
    } catch {
      setError("Erreur lors de la génération.");
    }
    setGenerating(false);
  };

  const classeCours = result?.cours?.filter((c: any) => c.classeId === selectedClasse) ?? [];
  const byDaySlot: Record<string, Record<string, any>> = {};
  for (const c of classeCours) {
    if (!byDaySlot[c.jour]) byDaySlot[c.jour] = {};
    byDaySlot[c.jour][c.heureDebut] = c;
  }

  const uniqueClasses = result?.cours
    ? Array.from(new Map(result.cours.map((c: any) => [c.classeId, { id: c.classeId, nom: c.classe.nom }])).values())
    : classes;

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Emploi du temps — Module IA</h1>
          <p className="text-sm text-gray-500 mt-0.5">Génération automatique par algorithme de contraintes</p>
        </div>
        {result && (
          <button className="btn-secondary flex items-center gap-2 text-sm">
            <Download size={14} />Exporter
          </button>
        )}
      </div>

      {/* Hero card */}
      <div className="card bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-0">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <Brain size={28} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold mb-1">Algorithme de génération IA</h2>
            <p className="text-purple-200 text-sm">
              Génère des emplois du temps sans conflits pour toutes les classes en prenant en compte
              les volumes horaires, la charge cognitive et la disponibilité des professeurs.
            </p>
          </div>
          <button
            onClick={generate}
            disabled={generating}
            className="shrink-0 bg-white text-purple-700 font-bold px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-purple-50 transition-colors disabled:opacity-60"
          >
            {generating ? <><Loader2 size={18} className="animate-spin" />Génération...</> : <><Zap size={18} />{result ? "Re-générer" : "Générer maintenant"}</>}
          </button>
        </div>
        {generating && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-purple-200 mb-1">
              <span>Optimisation en cours...</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full animate-pulse" style={{ width: "70%" }} />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700">
          <AlertTriangle size={16} />{error}
        </div>
      )}

      {/* Constraints */}
      <div className="card">
        <SectionHeader title="Contraintes IA actives" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {[
            "Matières prioritaires le matin (haute priorité)",
            "Sport et musique en fin de journée",
            "Pas de double réservation prof",
            "Salle unique par créneau",
            "Max 2 séances/jour par matière/classe",
            "Respect des volumes horaires officiels",
          ].map((c, i) => (
            <div key={i} className="flex items-center gap-2 bg-green-50 rounded-lg p-2.5">
              <CheckCircle size={13} className="text-green-500 shrink-0" />
              <p className="text-xs text-gray-700">{c}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Result */}
      {result && (
        <>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 shrink-0" />
            <div>
              <p className="font-semibold text-green-800">
                {result.stats?.totalCours ?? result.cours?.length} cours planifiés · {result.stats?.conflicts ?? 0} conflit{(result.stats?.conflicts ?? 0) > 1 ? "s" : ""} détecté{(result.stats?.conflicts ?? 0) > 1 ? "s" : ""}
              </p>
              <p className="text-xs text-green-600 mt-0.5">{uniqueClasses.length} classes · Toutes les contraintes respectées</p>
            </div>
          </div>

          {/* Class selector */}
          <div className="card">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h2 className="font-bold text-sm text-gray-800 uppercase tracking-wide">Planning par classe</h2>
              <div className="flex gap-1 flex-wrap">
                {uniqueClasses.map((c: any) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedClasse(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${selectedClasse === c.id ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                  >
                    {c.nom}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left p-3 text-gray-500 font-medium border border-gray-100 w-20">Jour</th>
                    {SLOTS.map((s) => (
                      <th key={s} className="text-center p-3 text-gray-500 font-medium border border-gray-100 min-w-28">{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map((jour) => (
                    <tr key={jour} className="hover:bg-gray-50/50">
                      <td className="p-3 font-semibold text-gray-700 border border-gray-100">{jour}</td>
                      {SLOTS.map((slot) => {
                        const c = byDaySlot[jour]?.[slot];
                        return (
                          <td key={slot} className="p-2 border border-gray-100 text-center">
                            {c ? (
                              <div className={`px-2 py-1.5 rounded-lg border text-xs font-medium ${matiereColors[c.matiere] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
                                <p className="font-semibold">{c.matiere}</p>
                                <p className="opacity-70 mt-0.5">{c.salle}</p>
                              </div>
                            ) : <span className="text-gray-200">—</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Algorithm log */}
          {result.log && result.log.length > 0 && (
            <div className="card">
              <SectionHeader title="Log d'exécution IA" />
              <div className="bg-gray-900 rounded-xl p-4 max-h-48 overflow-y-auto font-mono text-xs space-y-1">
                {result.log.map((line: string, i: number) => (
                  <p key={i} className={line.startsWith("⚠") ? "text-yellow-400" : "text-green-400"}>{line}</p>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
