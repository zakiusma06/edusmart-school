"use client";
import { useEffect, useState } from "react";
import { Loader2, Plus, AlertTriangle, CheckCircle, Package, Trash2 } from "lucide-react";

export default function InventairePage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ produit: "", categorie: "", quantite: "", quantiteMin: "5", expiration: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/inventaire").then(r => r.json()).then(d => { setItems(d); setLoading(false); });
  }, []);

  const updateQty = async (id: string, delta: number) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    const newQty = Math.max(0, item.quantite + delta);
    const statut = newQty < item.quantiteMin ? "bas" : "normal";
    await fetch(`/api/inventaire/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantite: newQty, statut }),
    });
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantite: newQty, statut } : i));
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Supprimer cet article ?")) return;
    await fetch(`/api/inventaire/${id}`, { method: "DELETE" });
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const quantite = Number(form.quantite);
    const quantiteMin = Number(form.quantiteMin);
    const res = await fetch("/api/inventaire", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, quantite, quantiteMin, statut: quantite < quantiteMin ? "bas" : "normal" }),
    });
    const item = await res.json();
    setItems(prev => [...prev, item]);
    setForm({ produit: "", categorie: "", quantite: "", quantiteMin: "5", expiration: "" });
    setShowAdd(false);
    setSaving(false);
  };

  const bas = items.filter(i => i.statut === "bas").length;
  const categories = Array.from(new Set(items.map(i => i.categorie)));

  return (
    <div className="space-y-5 max-w-[1000px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Inventaire</h1>
          <p className="text-sm text-gray-500">{items.length} articles · <span className={bas > 0 ? "text-red-600 font-medium" : ""}>{bas} en stock bas</span></p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2">
          <Plus size={16} />Ajouter un article
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="card border-2 border-blue-200">
          <h2 className="font-bold text-gray-800 mb-4">Nouvel article</h2>
          <form onSubmit={addItem} className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Produit *</label>
              <input required value={form.produit} onChange={e => setForm({...form, produit: e.target.value})} placeholder="Craies blanches"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Catégorie *</label>
              <input required value={form.categorie} onChange={e => setForm({...form, categorie: e.target.value})} placeholder="Fournitures"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Quantité *</label>
              <input required type="number" min="0" value={form.quantite} onChange={e => setForm({...form, quantite: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Quantité minimum</label>
              <input type="number" min="0" value={form.quantiteMin} onChange={e => setForm({...form, quantiteMin: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date expiration</label>
              <input type="date" value={form.expiration} onChange={e => setForm({...form, expiration: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 rounded-xl">
                {saving ? "..." : "Ajouter"}
              </button>
              <button type="button" onClick={() => setShowAdd(false)} className="flex-1 border border-gray-200 text-gray-600 text-sm py-2 rounded-xl hover:bg-gray-50">
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center h-40 items-center"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
      ) : (
        categories.map(cat => (
          <div key={cat}>
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">{cat}</h2>
            <div className="card p-0 overflow-hidden mb-4">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">PRODUIT</th>
                    <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">QUANTITÉ</th>
                    <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">MIN</th>
                    <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">EXPIRATION</th>
                    <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">STATUT</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.filter(i => i.categorie === cat).map((item: any) => (
                    <tr key={item.id} className={`hover:bg-gray-50 ${item.statut === "bas" ? "bg-red-50/30" : ""}`}>
                      <td className="px-4 py-3 font-medium text-gray-800 flex items-center gap-2">
                        <Package size={14} className="text-gray-400" />{item.produit}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 bg-gray-100 hover:bg-red-100 rounded-full text-sm font-bold transition-colors">−</button>
                          <span className={`font-bold text-base w-8 text-center ${item.quantite < item.quantiteMin ? "text-red-600" : "text-gray-800"}`}>{item.quantite}</span>
                          <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 bg-gray-100 hover:bg-green-100 rounded-full text-sm font-bold transition-colors">+</button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-500">{item.quantiteMin}</td>
                      <td className="px-4 py-3 text-center text-xs text-gray-500">{item.expiration ?? "—"}</td>
                      <td className="px-4 py-3 text-center">
                        {item.statut === "bas" ? (
                          <span className="flex items-center justify-center gap-1 text-red-600 text-xs font-medium"><AlertTriangle size={12} />Stock bas</span>
                        ) : (
                          <span className="flex items-center justify-center gap-1 text-green-600 text-xs font-medium"><CheckCircle size={12} />Normal</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => deleteItem(item.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
