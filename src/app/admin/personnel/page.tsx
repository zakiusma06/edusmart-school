"use client";
import { useEffect, useState } from "react";
import { Loader2, Mail, BookOpen, Users, GraduationCap } from "lucide-react";

export default function PersonnelPage() {
  const [profs, setProfs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/personnel").then(r => r.json()).then(d => { setProfs(d); setLoading(false); });
  }, []);

  return (
    <div className="space-y-5 max-w-[1100px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gestion du personnel</h1>
          <p className="text-sm text-gray-500 mt-0.5">{profs.length} professeur{profs.length > 1 ? "s" : ""} enregistré{profs.length > 1 ? "s" : ""}</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2">
          + Ajouter un professeur
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {profs.map((p: any) => (
            <div key={p.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-xl font-bold text-blue-700 shrink-0">
                  {p.user.prenom.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{p.user.prenom} {p.user.nom}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <BookOpen size={13} className="text-blue-500" />
                    <span className="text-sm text-blue-600 font-medium">{p.matiere}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Mail size={12} className="text-gray-400" />
                    <span className="text-xs text-gray-500">{p.user.email}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 pt-4 border-t border-gray-50">
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-800">{p.classes.length}</p>
                  <p className="text-xs text-gray-500">Classe{p.classes.length > 1 ? "s" : ""}</p>
                </div>
                <div className="text-center border-x border-gray-100">
                  <p className="text-lg font-bold text-gray-800">{p._count.cours}</p>
                  <p className="text-xs text-gray-500">Cours/sem</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-800">{p._count.notes}</p>
                  <p className="text-xs text-gray-500">Notes saisies</p>
                </div>
              </div>
              {p.classes.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.classes.map((c: any) => (
                    <span key={c.id} className="badge-blue">{c.nom} ({c._count.eleves} élèves)</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
