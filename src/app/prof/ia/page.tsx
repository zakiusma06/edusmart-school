"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Brain, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";

export default function ProfIAPage() {
  const { data: session } = useSession();
  const profId = (session?.user as any)?.profId;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profId) return;
    fetch(`/api/dashboard/prof?profId=${profId}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, [profId]);

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>;
  if (!data) return null;

  return (
    <div className="space-y-5 max-w-[900px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2"><Brain size={22} className="text-emerald-600" />Mon pilotage (IA)</h1>
        <p className="text-sm text-gray-500 mt-0.5">Analyse intelligente de vos classes et recommandations pédagogiques</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-gray-800">{data.classes?.length ?? 0}</p>
          <p className="text-xs text-gray-500 mt-1">Classes</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-gray-800">{data.notesRecentes?.length ?? 0}</p>
          <p className="text-xs text-gray-500 mt-1">Notes saisies</p>
        </div>
        <div className={`card text-center ${data.elevesArisque?.length > 0 ? "bg-red-50 border-red-100" : "bg-green-50"}`}>
          <p className={`text-3xl font-bold ${data.elevesArisque?.length > 0 ? "text-red-600" : "text-green-600"}`}>
            {data.elevesArisque?.length ?? 0}
          </p>
          <p className="text-xs text-gray-500 mt-1">Élèves à risque</p>
        </div>
      </div>

      {/* Students at risk */}
      {data.elevesArisque?.length > 0 && (
        <div className="card border-red-100 bg-red-50/40">
          <h2 className="font-bold text-red-800 mb-3 flex items-center gap-2"><AlertTriangle size={16} />Élèves nécessitant une attention</h2>
          <div className="space-y-3">
            {data.elevesArisque.map((e: any) => (
              <div key={e.id} className="bg-white rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 bg-red-100 rounded-full flex items-center justify-center text-red-700 font-bold text-sm">{e.nom[0]}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800">{e.nom}</p>
                  <p className="text-xs text-gray-500">{e.classe} · Moy: {e.moyenne ?? "—"}/20 · {e.absencesNonJustifiees} abs. non just.</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-red-700 bg-red-100 px-2 py-1 rounded-lg">{e.suggestion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Classes overview */}
      <div className="card">
        <h2 className="font-bold text-gray-800 mb-3">Aperçu des classes</h2>
        <div className="space-y-2">
          {data.classes?.map((cl: any) => (
            <div key={cl.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
              <div className="flex-1">
                <p className="font-medium text-gray-800">{cl.nom}</p>
                <p className="text-xs text-gray-400">{cl.totalEleves} élèves</p>
              </div>
              <div className="text-right">
                {cl.absentsAujourdhui > 0 ? (
                  <span className="text-xs text-red-600 font-medium flex items-center gap-1"><AlertTriangle size={11} />{cl.absentsAujourdhui} absent(s) auj.</span>
                ) : (
                  <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle size={11} />Présence complète</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent notes */}
      {data.notesRecentes?.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-gray-800 mb-3">Dernières notes saisies</h2>
          <div className="space-y-2">
            {data.notesRecentes.map((n: any) => (
              <div key={n.id} className="flex items-center gap-3 py-1.5 border-b border-gray-50 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{n.eleve.prenom} {n.eleve.nom} <span className="text-gray-400 font-normal">— {n.matiere}</span></p>
                  <p className="text-xs text-gray-400">{n.eleve.classe?.nom} · {n.type} · {n.date}</p>
                </div>
                <span className={`font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>
                  {n.valeur}/{n.sur}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
