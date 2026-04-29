"use client";
import { useEffect, useState, useCallback } from "react";
import { Search, UserPlus, Trash2, Eye, Loader2, Users, ChevronRight } from "lucide-react";
import Link from "next/link";

interface Eleve {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  statut: string;
  classe: { id: string; nom: string };
  notes: { valeur: number; sur: number }[];
  absences: { justifiee: boolean }[];
  paiements: { statut: string }[];
}

interface Classe {
  id: string;
  nom: string;
}

export default function ElevesPage() {
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [classeFilter, setClasseFilter] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchEleves = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (classeFilter) params.set("classeId", classeFilter);
    const res = await fetch(`/api/eleves?${params}`);
    const data = await res.json();
    setEleves(data);
    setLoading(false);
  }, [search, classeFilter]);

  useEffect(() => {
    fetch("/api/classes").then((r) => r.json()).then(setClasses);
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchEleves, 300);
    return () => clearTimeout(t);
  }, [fetchEleves]);

  const deleteEleve = async (id: string, nom: string) => {
    if (!confirm(`Supprimer ${nom} ? Cette action est irréversible.`)) return;
    setDeleting(id);
    await fetch(`/api/eleves/${id}`, { method: "DELETE" });
    setEleves((prev) => prev.filter((e) => e.id !== id));
    setDeleting(null);
  };

  const getMoyenne = (notes: Eleve["notes"]) => {
    if (!notes.length) return null;
    return (notes.reduce((s, n) => s + n.valeur, 0) / notes.length).toFixed(1);
  };

  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gestion des élèves</h1>
          <p className="text-sm text-gray-500 mt-0.5">{eleves.length} élève{eleves.length !== 1 ? "s" : ""} trouvé{eleves.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/admin/eleves/nouveau" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-sm">
          <UserPlus size={16} />Ajouter un élève
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={classeFilter}
          onChange={(e) => setClasseFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Toutes les classes</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 size={24} className="animate-spin text-blue-500" />
          </div>
        ) : eleves.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Users size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">Aucun élève trouvé</p>
            <p className="text-sm mt-1">Ajoutez votre premier élève</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">NOM COMPLET</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">CLASSE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">DATE NAISS.</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">MOYENNE</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">ABSENCES</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">PAIEMENT</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">STATUT</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {eleves.map((e) => {
                const moy = getMoyenne(e.notes);
                const absNj = e.absences.filter((a) => !a.justifiee).length;
                const pRetard = e.paiements.filter((p) => p.statut === "en_retard").length;
                return (
                  <tr key={e.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
                          {e.prenom.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{e.prenom} {e.nom}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge-blue">{e.classe.nom}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{e.dateNaissance}</td>
                    <td className="px-4 py-3">
                      {moy ? (
                        <span className={`font-bold ${Number(moy) >= 14 ? "text-green-600" : Number(moy) >= 10 ? "text-orange-500" : "text-red-600"}`}>
                          {moy}/20
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      {absNj > 0 ? (
                        <span className="badge-red">{absNj} non justifiée{absNj > 1 ? "s" : ""}</span>
                      ) : (
                        <span className="badge-green">{e.absences.length} total</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {pRetard > 0 ? (
                        <span className="badge-red">{pRetard} en retard</span>
                      ) : (
                        <span className="badge-green">À jour</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${e.statut === "actif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {e.statut}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/admin/eleves/${e.id}`} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye size={15} />
                        </Link>
                        <button
                          onClick={() => deleteEleve(e.id, `${e.prenom} ${e.nom}`)}
                          disabled={deleting === e.id}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          {deleting === e.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
