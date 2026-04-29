"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Users, BookOpen } from "lucide-react";
import Link from "next/link";

export default function MesClassesPage() {
  const { data: session } = useSession();
  const profId = (session?.user as any)?.profId;
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profId) return;
    fetch(`/api/cours?profId=${profId}`)
      .then(r => r.json())
      .then(cours => {
        const map: Record<string, any> = {};
        cours.forEach((c: any) => {
          if (!map[c.classeId]) map[c.classeId] = { ...c.classe, matieres: new Set(), cours: [] };
          map[c.classeId].matieres.add(c.matiere);
          map[c.classeId].cours.push(c);
        });
        setClasses(Object.values(map).map((cl: any) => ({ ...cl, matieres: Array.from(cl.matieres) })));
        setLoading(false);
      });
  }, [profId]);

  const [elevesMap, setElevesMap] = useState<Record<string, any[]>>({});
  useEffect(() => {
    classes.forEach(cl => {
      fetch(`/api/eleves?classeId=${cl.id}`)
        .then(r => r.json())
        .then(d => setElevesMap(prev => ({ ...prev, [cl.id]: d })));
    });
  }, [classes]);

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 size={32} className="animate-spin text-emerald-500" /></div>;

  return (
    <div className="space-y-5 max-w-[1000px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Mes classes</h1>
        <p className="text-sm text-gray-500 mt-0.5">{classes.length} classe{classes.length > 1 ? "s" : ""} assignée{classes.length > 1 ? "s" : ""}</p>
      </div>

      {classes.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p>Aucune classe assignée. Générez d'abord l'emploi du temps.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {classes.map(cl => {
            const eleves = elevesMap[cl.id] ?? [];
            return (
              <div key={cl.id} className="card space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-bold text-gray-900 text-lg">{cl.nom}</h2>
                    <p className="text-xs text-gray-500">{cl.niveau}</p>
                  </div>
                  <span className="badge-blue">{eleves.length} élèves</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cl.matieres.map((m: string) => (
                    <span key={m} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">{m}</span>
                  ))}
                </div>
                <div className="divide-y divide-gray-50 max-h-40 overflow-y-auto">
                  {eleves.map((e: any) => (
                    <div key={e.id} className="flex items-center gap-2 py-1.5">
                      <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-xs font-bold text-emerald-700">{e.prenom[0]}</div>
                      <span className="text-sm text-gray-700">{e.prenom} {e.nom}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <Link href="/prof/appel" className="flex-1 text-center text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium py-1.5 rounded-lg transition-colors">
                    Faire l'appel
                  </Link>
                  <Link href="/prof/notes/ajouter" className="flex-1 text-center text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-1.5 rounded-lg transition-colors">
                    Ajouter une note
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
