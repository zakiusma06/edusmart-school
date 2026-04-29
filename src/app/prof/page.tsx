"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  CheckSquare, Plus, Brain, AlertTriangle, Loader2,
  TrendingUp, Users, Clock, BookOpen,
} from "lucide-react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import SectionHeader from "@/components/ui/SectionHeader";

export default function ProfDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    const profId = (session?.user as any)?.profId;
    const email = session?.user?.email;
    if (!profId && !email) { setLoading(false); return; }
    const param = profId ? `profId=${profId}` : `email=${encodeURIComponent(email!)}`;
    fetch(`/api/dashboard/prof?${param}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [session, status]);

  if (status === "loading" || loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>;
  }

  if (!data) return (
    <div className="text-center py-20 text-gray-400">
      <p className="font-medium">Session expirée ou compte non lié à un professeur.</p>
      <a href="/login" className="mt-3 inline-block text-sm text-emerald-600 hover:underline">Se reconnecter →</a>
    </div>
  );

  const profName = session?.user?.name ?? "Professeur";

  return (
    <div className="space-y-6 max-w-[1100px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Bonjour, {profName}</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card bg-blue-50 border-blue-100">
          <div className="flex items-center gap-3">
            <Users size={20} className="text-blue-600" />
            <div><p className="text-xs text-blue-600">Absents aujourd'hui</p><p className="text-2xl font-bold text-blue-800">{data.absencesToday}</p></div>
          </div>
        </div>
        <div className="card bg-emerald-50 border-emerald-100">
          <div className="flex items-center gap-3">
            <BookOpen size={20} className="text-emerald-600" />
            <div><p className="text-xs text-emerald-600">Cours aujourd'hui</p><p className="text-2xl font-bold text-emerald-800">{data.coursAujourdhui.length}</p></div>
          </div>
        </div>
        <div className="card bg-purple-50 border-purple-100">
          <div className="flex items-center gap-3">
            <Brain size={20} className="text-purple-600" />
            <div><p className="text-xs text-purple-600">Élèves à risque</p><p className="text-2xl font-bold text-purple-800">{data.elevesArisque.length}</p></div>
          </div>
        </div>
      </div>

      {/* Cours du jour + IA */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Cours */}
        <div className="card lg:col-span-2">
          <SectionHeader title="Cours du jour" />
          {data.coursAujourdhui.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Clock size={32} className="mx-auto mb-2 opacity-30" />
              <p>Pas de cours aujourd'hui</p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.coursAujourdhui.map((c: any) => (
                <div key={c.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors group">
                  <div className="text-center w-16 shrink-0">
                    <p className="text-xs font-bold text-gray-700">{c.heureDebut}</p>
                    <p className="text-xs text-gray-400">{c.heureFin}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 group-hover:text-emerald-700">{c.matiere}</p>
                    <p className="text-xs text-gray-500">{c.classe} · {c.salle} · {c.totalEleves} élèves</p>
                  </div>
                  <Link
                    href={`/prof/appel?classeId=${c.classeId}&matiere=${encodeURIComponent(c.matiere)}`}
                    className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition-colors font-medium shrink-0"
                  >
                    Faire l'appel
                  </Link>
                </div>
              ))}
            </div>
          )}

          {/* Quick actions */}
          <div className="mt-4 flex gap-2 flex-wrap">
            <Link href="/prof/notes/ajouter" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors">
              <Plus size={14} />Ajouter une note
            </Link>
            <Link href="/prof/appel" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors">
              <CheckSquare size={14} />Faire l'appel
            </Link>
          </div>
        </div>

        {/* IA */}
        <div className="card border-l-4 border-purple-500">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center"><Brain size={16} className="text-purple-600" /></div>
            <div><h2 className="font-bold text-sm">IA — Élèves en difficulté</h2><p className="text-xs text-purple-600">Détection automatique</p></div>
          </div>
          {data.elevesArisque.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">Aucun élève en difficulté ✓</div>
          ) : (
            <div className="space-y-2">
              {data.elevesArisque.map((e: any) => (
                <div key={e.id} className="bg-red-50 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-bold text-gray-800">{e.nom}</p>
                    {e.moyenne && <span className="badge-red">{e.moyenne}/20</span>}
                  </div>
                  <p className="text-xs text-gray-500">{e.classe} · {e.absencesNonJustifiees} abs.</p>
                  <p className="text-xs text-blue-600 mt-1.5 font-medium">💡 {e.suggestion}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Classes */}
      <div className="card">
        <SectionHeader title="Mes classes" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.classes.map((c: any) => (
            <div key={c.id} className="bg-gray-50 hover:bg-emerald-50 rounded-xl p-4 transition-colors group cursor-pointer text-center">
              <p className="font-bold text-gray-800 group-hover:text-emerald-700">{c.nom}</p>
              <p className="text-xs text-gray-500 mt-1">{c.totalEleves} élèves</p>
              {c.absentsAujourdhui > 0 ? (
                <span className="badge-red mt-2 inline-block">{c.absentsAujourdhui} absent{c.absentsAujourdhui > 1 ? "s" : ""}</span>
              ) : (
                <span className="badge-green mt-2 inline-block">Tous présents</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Notes récentes */}
      <div className="card">
        <SectionHeader title="Notes récentes" action="Tout voir →" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs text-gray-500 pb-2">Élève</th>
                <th className="text-left text-xs text-gray-500 pb-2">Classe</th>
                <th className="text-left text-xs text-gray-500 pb-2">Matière</th>
                <th className="text-left text-xs text-gray-500 pb-2">Note</th>
                <th className="text-left text-xs text-gray-500 pb-2">Type</th>
                <th className="text-left text-xs text-gray-500 pb-2">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.notesRecentes.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-6 text-gray-400">Aucune note enregistrée</td></tr>
              ) : data.notesRecentes.map((n: any) => (
                <tr key={n.id} className="hover:bg-gray-50">
                  <td className="py-2.5 font-medium text-gray-800">{n.eleve.prenom} {n.eleve.nom}</td>
                  <td className="py-2.5 text-gray-500 text-xs">{n.eleve.classe.nom}</td>
                  <td className="py-2.5 text-gray-700">{n.matiere}</td>
                  <td className="py-2.5">
                    <span className={`font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>
                      {n.valeur}/{n.sur}
                    </span>
                  </td>
                  <td className="py-2.5"><span className="badge-blue">{n.type}</span></td>
                  <td className="py-2.5 text-xs text-gray-400">{n.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
