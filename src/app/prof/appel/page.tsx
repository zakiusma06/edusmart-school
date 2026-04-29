"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle, XCircle, Loader2, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Eleve {
  id: string;
  nom: string;
  prenom: string;
}

function AppelContent() {
  const { data: session } = useSession();
  const params = useSearchParams();
  const classeId = params.get("classeId") ?? "";
  const matiere = params.get("matiere") ?? "Cours";

  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [presences, setPresences] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [classes, setClasses] = useState<{ id: string; nom: string }[]>([]);
  const [selectedClasse, setSelectedClasse] = useState(classeId);

  useEffect(() => {
    fetch("/api/classes").then((r) => r.json()).then((d) => {
      setClasses(d);
      if (!classeId && d.length > 0) setSelectedClasse(d[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedClasse) return;
    setLoading(true);
    setSaved(false);
    fetch(`/api/eleves?classeId=${selectedClasse}`)
      .then((r) => r.json())
      .then((data) => {
        setEleves(data);
        const initial: Record<string, boolean> = {};
        data.forEach((e: Eleve) => (initial[e.id] = true));
        setPresences(initial);
        setLoading(false);
      });
  }, [selectedClasse]);

  const toggle = (id: string) => setPresences((p) => ({ ...p, [id]: !p[id] }));
  const allPresent = () => setPresences((p) => Object.fromEntries(Object.keys(p).map((k) => [k, true])));

  const saveAppel = async () => {
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    const absents = eleves.filter((e) => !presences[e.id]);

    await Promise.all(
      absents.map((e) =>
        fetch("/api/absences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eleveId: e.id, date: today, matiere }),
        })
      )
    );

    setSaving(false);
    setSaved(true);
  };

  const presents = eleves.filter((e) => presences[e.id]).length;
  const absents = eleves.filter((e) => !presences[e.id]).length;

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/prof" className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Faire l'appel</h1>
          <p className="text-sm text-gray-500">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 flex-wrap items-center">
        <select
          value={selectedClasse}
          onChange={(e) => setSelectedClasse(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
        >
          {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
        <input
          type="text"
          defaultValue={matiere}
          placeholder="Matière"
          id="matiere-input"
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-36"
        />
        <button onClick={allPresent} className="text-sm text-emerald-700 font-medium hover:underline">
          Tous présents
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        <div className="bg-green-50 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <CheckCircle size={16} className="text-green-600" />
          <span className="text-sm font-bold text-green-700">{presents} présents</span>
        </div>
        <div className="bg-red-50 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <XCircle size={16} className="text-red-600" />
          <span className="text-sm font-bold text-red-700">{absents} absent{absents > 1 ? "s" : ""}</span>
        </div>
      </div>

      {/* Eleve list */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32"><Loader2 size={24} className="animate-spin text-emerald-500" /></div>
        ) : (
          <div className="divide-y divide-gray-50">
            {eleves.map((e) => {
              const present = presences[e.id] ?? true;
              return (
                <button
                  key={e.id}
                  onClick={() => toggle(e.id)}
                  className={`w-full flex items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-gray-50 ${!present ? "bg-red-50/50" : ""}`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${present ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {e.prenom.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold ${present ? "text-gray-800" : "text-red-700"}`}>
                      {e.prenom} {e.nom}
                    </p>
                  </div>
                  <div className={`flex items-center gap-1.5 text-sm font-medium ${present ? "text-green-600" : "text-red-600"}`}>
                    {present ? <><CheckCircle size={16} />Présent</> : <><XCircle size={16} />Absent</>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Save */}
      {saved ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 text-green-700">
          <CheckCircle size={20} />
          <div>
            <p className="font-semibold">Appel enregistré !</p>
            <p className="text-sm">{absents} absence{absents > 1 ? "s" : ""} signalée{absents > 1 ? "s" : ""} pour aujourd'hui.</p>
          </div>
        </div>
      ) : (
        <button
          onClick={saveAppel}
          disabled={saving || eleves.length === 0}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          {saving ? <><Loader2 size={16} className="animate-spin" />Enregistrement...</> : <><Save size={16} />Enregistrer l'appel ({absents} absent{absents > 1 ? "s" : ""})</>}
        </button>
      )}
    </div>
  );
}

export default function AppelPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>}>
      <AppelContent />
    </Suspense>
  );
}
