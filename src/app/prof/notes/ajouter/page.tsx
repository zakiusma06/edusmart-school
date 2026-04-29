"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function AjouterNotePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [classes, setClasses] = useState<any[]>([]);
  const [eleves, setEleves] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const profId = (session?.user as any)?.profId;

  const [form, setForm] = useState({
    classeId: "", eleveId: "", matiere: "", valeur: "", sur: "20",
    type: "Devoir", date: new Date().toISOString().split("T")[0], commentaire: "",
  });

  const matieres = ["Mathématiques", "Français", "Sciences", "Histoire-Géo", "Anglais", "Physique", "Sport", "Musique"];

  useEffect(() => {
    fetch("/api/classes").then((r) => r.json()).then(setClasses);
  }, []);

  useEffect(() => {
    if (!form.classeId) return;
    fetch(`/api/eleves?classeId=${form.classeId}`).then((r) => r.json()).then(setEleves);
    setForm((f) => ({ ...f, eleveId: "" }));
  }, [form.classeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    if (Number(form.valeur) > Number(form.sur)) {
      setError(`La note ne peut pas dépasser ${form.sur}.`);
      setSaving(false);
      return;
    }

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, profId }),
    });

    if (res.ok) {
      setSaved(true);
      setTimeout(() => router.push("/prof"), 1500);
    } else {
      const d = await res.json();
      setError(d.error ?? "Erreur.");
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
          <p className="font-bold text-gray-800 text-lg">Note enregistrée !</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/prof" className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"><ArrowLeft size={18} /></Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Ajouter une note</h1>
          <p className="text-sm text-gray-500">Enregistrer une évaluation</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Classe *</label>
              <select required value={form.classeId} onChange={(e) => setForm({ ...form, classeId: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="">Sélectionner</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Élève *</label>
              <select required value={form.eleveId} onChange={(e) => setForm({ ...form, eleveId: e.target.value })}
                disabled={!form.classeId}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white disabled:opacity-50">
                <option value="">Sélectionner</option>
                {eleves.map((e) => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Matière *</label>
            <select required value={form.matiere} onChange={(e) => setForm({ ...form, matiere: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Sélectionner</option>
              {matieres.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Note *</label>
              <input required type="number" min="0" max={form.sur} step="0.5"
                value={form.valeur} onChange={(e) => setForm({ ...form, valeur: e.target.value })}
                placeholder="16"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Sur</label>
              <select value={form.sur} onChange={(e) => setForm({ ...form, sur: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="20">20</option>
                <option value="10">10</option>
                <option value="5">5</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Type *</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option>Devoir</option>
                <option>Contrôle</option>
                <option>Participation</option>
                <option>Examen</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date *</label>
            <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Commentaire</label>
            <textarea value={form.commentaire} onChange={(e) => setForm({ ...form, commentaire: e.target.value })}
              placeholder="Très bon travail..." rows={2}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
          </div>

          <div className="flex gap-3 pt-1">
            <Link href="/prof" className="flex-1 text-center border border-gray-200 text-gray-600 font-medium py-2.5 rounded-xl hover:bg-gray-50 text-sm">Annuler</Link>
            <button type="submit" disabled={saving}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm">
              {saving ? <><Loader2 size={15} className="animate-spin" />Enregistrement...</> : <><Save size={15} />Enregistrer la note</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
