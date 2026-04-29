"use client";
import { useState } from "react";
import { Save, School, MapPin, Phone, Mail, Globe } from "lucide-react";

export default function ParametresPage() {
  const [form, setForm] = useState({
    nom: "École Privée El Amel",
    wilaya: "Alger",
    adresse: "Rue des Martyrs, Bab El Oued",
    telephone: "+213 21 XX XX XX",
    email: "contact@elamel.dz",
    siteWeb: "www.elamel.dz",
    annee: "2025-2026",
    directeur: "M. Ahmed Benali",
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5 max-w-[700px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Paramètres de l'établissement</h1>
        <p className="text-sm text-gray-500 mt-0.5">Informations générales de l'école</p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="card space-y-4">
          <h2 className="font-bold text-gray-800 flex items-center gap-2"><School size={16} />Informations générales</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nom de l'établissement</label>
              <input value={form.nom} onChange={e => setForm({...form, nom: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Année scolaire</label>
              <input value={form.annee} onChange={e => setForm({...form, annee: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Directeur / Directrice</label>
              <input value={form.directeur} onChange={e => setForm({...form, directeur: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Wilaya</label>
              <input value={form.wilaya} onChange={e => setForm({...form, wilaya: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1"><MapPin size={12} className="inline mr-1" />Adresse</label>
            <input value={form.adresse} onChange={e => setForm({...form, adresse: e.target.value})}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="font-bold text-gray-800">Contact</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1"><Phone size={12} className="inline mr-1" />Téléphone</label>
              <input value={form.telephone} onChange={e => setForm({...form, telephone: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1"><Mail size={12} className="inline mr-1" />Email</label>
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1"><Globe size={12} className="inline mr-1" />Site web</label>
              <input value={form.siteWeb} onChange={e => setForm({...form, siteWeb: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-colors">
          <Save size={15} />{saved ? "Enregistré ✓" : "Sauvegarder"}
        </button>
      </form>
    </div>
  );
}
