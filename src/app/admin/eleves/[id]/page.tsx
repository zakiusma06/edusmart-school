"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, FileText, AlertTriangle, CreditCard } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function EleveDetailPage() {
  const { id } = useParams();
  const [eleve, setEleve] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/eleves/${id}`).then(r => r.json()).then(d => { setEleve(d); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-blue-500" /></div>;
  if (!eleve || eleve.error) return <div className="text-red-500">Élève introuvable.</div>;

  const moyenne = eleve.notes.length > 0 ? (eleve.notes.reduce((s: number, n: any) => s + n.valeur, 0) / eleve.notes.length).toFixed(1) : null;
  const absNj = eleve.absences.filter((a: any) => !a.justifiee).length;
  const pRetard = eleve.paiements.filter((p: any) => p.statut === "en_retard").length;

  return (
    <div className="space-y-5 max-w-[900px]">
      <div className="flex items-center gap-3">
        <Link href="/admin/eleves" className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"><ArrowLeft size={18} /></Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{eleve.prenom} {eleve.nom}</h1>
          <p className="text-sm text-gray-500">{eleve.classe.nom} · Né(e) le {eleve.dateNaissance}</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card text-center">
          <p className={`text-2xl font-bold ${moyenne && Number(moyenne) >= 14 ? "text-green-600" : moyenne && Number(moyenne) >= 10 ? "text-orange-500" : moyenne ? "text-red-600" : "text-gray-300"}`}>
            {moyenne ?? "—"}
          </p>
          <p className="text-xs text-gray-500 mt-1">Moyenne générale</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-gray-800">{eleve.notes.length}</p>
          <p className="text-xs text-gray-500 mt-1">Notes</p>
        </div>
        <div className={`card text-center ${absNj > 0 ? "bg-red-50 border-red-100" : ""}`}>
          <p className={`text-2xl font-bold ${absNj > 0 ? "text-red-600" : "text-gray-800"}`}>{eleve.absences.length}</p>
          <p className="text-xs text-gray-500 mt-1">{absNj > 0 ? `${absNj} non justifiée(s)` : "Absences"}</p>
        </div>
        <div className={`card text-center ${pRetard > 0 ? "bg-red-50 border-red-100" : ""}`}>
          <p className={`text-2xl font-bold ${pRetard > 0 ? "text-red-600" : "text-green-600"}`}>{pRetard > 0 ? pRetard : "✓"}</p>
          <p className="text-xs text-gray-500 mt-1">{pRetard > 0 ? "Retard(s) paiement" : "Paiements OK"}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Notes */}
        <div className="card">
          <h2 className="font-bold text-sm text-gray-700 uppercase tracking-wide mb-3">Notes</h2>
          {eleve.notes.length === 0 ? <p className="text-gray-400 text-sm text-center py-4">Aucune note</p> : (
            <div className="space-y-2">
              {eleve.notes.map((n: any) => (
                <div key={n.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">{n.matiere}</p>
                    <p className="text-xs text-gray-400">{n.type} · {n.date}</p>
                    {n.commentaire && <p className="text-xs text-blue-600 mt-0.5">"{n.commentaire}"</p>}
                  </div>
                  <span className={`font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>
                    {n.valeur}/{n.sur}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Absences */}
        <div className="card">
          <h2 className="font-bold text-sm text-gray-700 uppercase tracking-wide mb-3">Absences</h2>
          {eleve.absences.length === 0 ? <p className="text-gray-400 text-sm text-center py-4">Aucune absence ✓</p> : (
            <div className="space-y-2">
              {eleve.absences.map((a: any) => (
                <div key={a.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">{a.matiere}</p>
                    <p className="text-xs text-gray-400">{a.date}</p>
                    {a.justification && <p className="text-xs text-green-600">"{a.justification}"</p>}
                  </div>
                  <span className={a.justifiee ? "badge-green" : "badge-red"}>{a.justifiee ? "Justifiée" : "Non justifiée"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Paiements */}
        <div className="card lg:col-span-2">
          <h2 className="font-bold text-sm text-gray-700 uppercase tracking-wide mb-3">Paiements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {eleve.paiements.map((p: any) => (
              <div key={p.id} className={`rounded-xl p-3 ${p.statut === "payé" ? "bg-green-50" : p.statut === "en_retard" ? "bg-red-50" : "bg-yellow-50"}`}>
                <p className="text-xs font-bold text-gray-700">{p.mois}</p>
                <p className="text-sm font-bold text-gray-900 mt-1">{p.montant.toLocaleString()} DA</p>
                <span className={`text-xs font-medium mt-1 inline-block ${p.statut === "payé" ? "text-green-600" : p.statut === "en_retard" ? "text-red-600" : "text-yellow-600"}`}>
                  {p.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Parent info */}
      {eleve.parent && (
        <div className="card bg-violet-50 border-violet-100">
          <h2 className="font-bold text-sm text-violet-800 mb-2">Parent lié</h2>
          <p className="text-sm text-violet-700">{eleve.parent.user.prenom} {eleve.parent.user.nom}</p>
          <p className="text-xs text-violet-500">{eleve.parent.user.email}</p>
        </div>
      )}
    </div>
  );
}
