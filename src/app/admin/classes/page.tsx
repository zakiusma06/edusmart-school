"use client";
import { useEffect, useState } from "react";
import { Loader2, Users, BookOpen } from "lucide-react";
import Link from "next/link";

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/classes").then(r => r.json()).then(d => { setClasses(d); setLoading(false); });
  }, []);

  const niveaux = Array.from(new Set(classes.map(c => c.niveau))).sort();

  return (
    <div className="space-y-5 max-w-[1000px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gestion des classes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{classes.length} classes · {niveaux.length} niveaux</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl">
          + Créer une classe
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
      ) : (
        niveaux.map(niveau => (
          <div key={niveau}>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">{niveau}</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {classes.filter(c => c.niveau === niveau).map((c: any) => (
                <Link key={c.id} href={`/admin/eleves?classeId=${c.id}`} className="card hover:shadow-md transition-all hover:scale-[1.02] group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <BookOpen size={18} className="text-blue-600" />
                    </div>
                    <span className="badge-blue">{c._count.eleves} élèves</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-700">{c.nom}</h3>
                  <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
                    <Users size={13} />
                    {c.prof ? `${c.prof.user.prenom} ${c.prof.user.nom}` : "Aucun professeur principal"}
                  </p>
                  {c.prof && (
                    <p className="text-xs text-blue-600 mt-0.5">{c.prof.matiere}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
