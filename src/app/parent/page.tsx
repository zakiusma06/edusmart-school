"use client";
import { useEffect, useState, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  CreditCard, FileCheck, Phone, Download, TrendingUp,
  CheckCircle, AlertTriangle, Loader2, Send, Clock,
} from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
const matiereColors: Record<string, string> = {
  Mathématiques: "bg-blue-100 text-blue-700",
  Français: "bg-green-100 text-green-700",
  Anglais: "bg-yellow-100 text-yellow-700",
  Sciences: "bg-teal-100 text-teal-700",
  Sport: "bg-red-100 text-red-700",
  "Histoire-Géo": "bg-orange-100 text-orange-700",
  Physique: "bg-purple-100 text-purple-700",
  Musique: "bg-pink-100 text-pink-700",
};

interface Message { from: "bot" | "user"; text: string }

export default function ParentDashboard() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEnfant, setSelectedEnfant] = useState(0);
  const [selectedDay, setSelectedDay] = useState("Lundi");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Bonjour ! Comment puis-je vous aider aujourd'hui ?" },
  ]);
  const [justifying, setJustifying] = useState<string | null>(null);
  const [justifText, setJustifText] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "loading") return;
    const parentId = (session?.user as any)?.parentId;
    const email = session?.user?.email;
    if (!parentId && !email) { setLoading(false); return; }
    const param = parentId ? `parentId=${parentId}` : `email=${encodeURIComponent(email!)}`;
    fetch(`/api/dashboard/parent?${param}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [session, status]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  const enfant = data?.enfants?.[selectedEnfant];

  const getBotReply = (msg: string): string => {
    const m = msg.toLowerCase();
    if (!enfant) return "Données non disponibles.";
    if (m.includes("présent") || m.includes("absent")) {
      return enfant.presenceAujourdhui
        ? `✅ ${enfant.prenom} est bien présent(e) aujourd'hui en ${enfant.classe}.`
        : `❌ ${enfant.prenom} est absent(e) aujourd'hui. N'oubliez pas de justifier l'absence.`;
    }
    if (m.includes("paiement") || m.includes("montant") || m.includes("retard")) {
      const retard = enfant.paiements?.filter((p: any) => p.statut === "en_retard") ?? [];
      return retard.length > 0
        ? `⚠️ ${retard.length} paiement(s) en retard : ${retard.map((p: any) => p.mois).join(", ")}. Total : ${retard.reduce((s: number, p: any) => s + p.montant, 0).toLocaleString()} DA`
        : `✅ Tous les paiements de ${enfant.prenom} sont à jour.`;
    }
    if (m.includes("note") || m.includes("moyenne")) {
      const moy = enfant.moyenne;
      return moy
        ? `📊 Moyenne de ${enfant.prenom} : ${moy}/20. ${moy >= 14 ? "Excellent niveau !" : moy >= 10 ? "Niveau correct." : "Des efforts sont nécessaires."}`
        : `Aucune note disponible pour ${enfant.prenom}.`;
    }
    if (m.includes("absence")) {
      const nj = enfant.absences?.filter((a: any) => !a.justifiee).length ?? 0;
      return `${enfant.prenom} a ${enfant.absences?.length ?? 0} absence(s) au total, dont ${nj} non justifiée(s).`;
    }
    if (m.includes("événement") || m.includes("sortie") || m.includes("réunion")) {
      const ev = data?.evenements?.[0];
      return ev ? `📅 Prochain événement : "${ev.titre}" le ${new Date(ev.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.` : "Aucun événement à venir.";
    }
    if (m.includes("contact") || m.includes("professeur")) {
      return "📞 Pour contacter l'école : 021-XX-XX-XX · contact@ecole.dz\nLe professeur principal peut être joint via la messagerie de l'application.";
    }
    return "Je vais transmettre votre demande à l'administration. Vous recevrez une réponse dans les 24h.";
  };

  const sendMessage = (text?: string) => {
    const msg = (text || chatInput).trim();
    if (!msg) return;
    const reply = getBotReply(msg);
    setMessages((m) => [...m, { from: "user", text: msg }, { from: "bot", text: reply }]);
    setChatInput("");
  };

  const justifyAbsence = async (absenceId: string) => {
    const res = await fetch(`/api/absences/${absenceId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ justifiee: true, justification: justifText || "Justifié par le parent" }),
    });
    if (res.ok) {
      setData((prev: any) => ({
        ...prev,
        enfants: prev.enfants.map((e: any, i: number) =>
          i === selectedEnfant
            ? { ...e, absences: e.absences.map((a: any) => a.id === absenceId ? { ...a, justifiee: true, justification: justifText } : a) }
            : e
        ),
      }));
      setJustifying(null);
      setJustifText("");
    }
  };

  if (status === "loading" || loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-violet-500" /></div>;
  }

  if (!data || !enfant) {
    return <div className="text-gray-400 text-center py-16">Aucun enfant lié à ce compte.</div>;
  }

  const dayCours = enfant.cours?.filter((c: any) => c.jour === selectedDay) ?? [];
  const recentNotes = enfant.notes?.slice(0, 5) ?? [];
  const nonJustifiees = enfant.absences?.filter((a: any) => !a.justifiee) ?? [];

  return (
    <div className="space-y-5 max-w-[1200px] pb-20">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Espace parent</h1>
        <p className="text-sm text-gray-500">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      </div>

      {/* Enfant selector */}
      {data.enfants.length > 1 && (
        <div className="flex gap-2">
          {data.enfants.map((e: any, i: number) => (
            <button key={e.id} onClick={() => setSelectedEnfant(i)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${selectedEnfant === i ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
              {e.prenom}
            </button>
          ))}
        </div>
      )}

      {/* Enfant card */}
      <div className="card bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-0">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-bold shrink-0">
            {enfant.prenom.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-lg font-bold">{enfant.prenom} {enfant.nom}</h2>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${enfant.presenceAujourdhui ? "bg-green-400/30 text-green-100" : "bg-red-400/30 text-red-100"}`}>
                {enfant.presenceAujourdhui ? "✓ Présent(e)" : "✗ Absent(e)"} aujourd'hui
              </span>
            </div>
            <p className="text-violet-200 text-sm">{enfant.classe}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0">
            <div className="text-center">
              <p className="text-2xl font-bold">{enfant.moyenne ?? "—"}</p>
              <p className="text-xs text-violet-200">Moyenne</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{enfant.absences?.length ?? 0}</p>
              <p className="text-xs text-violet-200">Absences</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(enfant.paiementEnRetard > 0 || enfant.absencesNonJustifiees > 0) && (
        <div className="grid md:grid-cols-2 gap-3">
          {enfant.paiementEnRetard > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-3">
              <AlertTriangle size={18} className="text-red-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800">{enfant.paiementEnRetard} paiement(s) en retard</p>
                <a href="/parent/paiements" className="text-xs text-red-600 underline">Voir et payer →</a>
              </div>
            </div>
          )}
          {enfant.absencesNonJustifiees > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-center gap-3">
              <AlertTriangle size={18} className="text-yellow-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-yellow-800">{enfant.absencesNonJustifiees} absence(s) non justifiée(s)</p>
                <button className="text-xs text-yellow-700 underline">Justifier maintenant</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        {[
          { icon: CreditCard, label: "Payer", color: "bg-violet-600 hover:bg-violet-700" },
          { icon: FileCheck, label: "Justifier absence", color: "bg-orange-500 hover:bg-orange-600" },
          { icon: Phone, label: "Contacter école", color: "bg-blue-600 hover:bg-blue-700" },
          { icon: Download, label: "Documents", color: "bg-teal-600 hover:bg-teal-700" },
        ].map((a) => (
          <button key={a.label} className={`${a.color} text-white text-sm font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-sm`}>
            <a.icon size={16} />{a.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Notes */}
        <div className="card">
          <SectionHeader title="Notes récentes" />
          <div className="space-y-2">
            {recentNotes.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Aucune note</p>
            ) : recentNotes.map((n: any) => (
              <div key={n.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{n.matiere}</p>
                  <p className="text-xs text-gray-500">{n.type} · {n.date}</p>
                </div>
                <span className={`text-lg font-bold ${n.valeur >= 14 ? "text-green-600" : n.valeur >= 10 ? "text-orange-500" : "text-red-600"}`}>
                  {n.valeur}<span className="text-xs text-gray-400">/{n.sur}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Absences */}
        <div className="card">
          <SectionHeader title="Absences" />
          <div className="space-y-2">
            {(enfant.absences ?? []).length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Aucune absence ✓</p>
            ) : (enfant.absences ?? []).slice(0, 5).map((a: any) => (
              <div key={a.id} className="py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{a.matiere}</p>
                    <p className="text-xs text-gray-500">{a.date}</p>
                  </div>
                  {a.justifiee ? (
                    <span className="badge-green">Justifiée</span>
                  ) : (
                    <span className="badge-red">Non justifiée</span>
                  )}
                </div>
                {!a.justifiee && (
                  <div className="mt-1.5">
                    {justifying === a.id ? (
                      <div className="flex gap-2 items-center">
                        <input value={justifText} onChange={(e) => setJustifText(e.target.value)} placeholder="Motif..."
                          className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-violet-500" />
                        <button onClick={() => justifyAbsence(a.id)} className="bg-violet-600 text-white text-xs px-2 py-1 rounded-lg">OK</button>
                        <button onClick={() => setJustifying(null)} className="text-gray-400 text-xs">✕</button>
                      </div>
                    ) : (
                      <button onClick={() => setJustifying(a.id)} className="text-xs text-violet-700 underline font-medium">Justifier</button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Paiements */}
        <div className="card">
          <SectionHeader title="Paiements" />
          <div className="space-y-2">
            {(enfant.paiements ?? []).map((p: any) => (
              <div key={p.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800">{p.mois}</p>
                  <p className="text-xs text-gray-400">{p.datePaiement ?? "Non payé"}</p>
                </div>
                <p className="text-sm font-bold text-gray-700">{p.montant.toLocaleString()} DA</p>
                <span className={p.statut === "payé" ? "badge-green" : p.statut === "en_retard" ? "badge-red" : "badge-yellow"}>
                  {p.statut === "en_retard" ? "retard" : p.statut === "en_attente" ? "attente" : "payé"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emploi du temps + Chatbot */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* EDT */}
        <div className="card">
          <SectionHeader title="Emploi du temps" />
          <div className="flex gap-1 mb-3 overflow-x-auto">
            {DAYS.map((d) => (
              <button key={d} onClick={() => setSelectedDay(d)} className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${selectedDay === d ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                {d}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {dayCours.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Pas de cours ce jour</p>
            ) : dayCours.sort((a: any, b: any) => a.heureDebut.localeCompare(b.heureDebut)).map((c: any) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-12 shrink-0">{c.heureDebut}</span>
                <span className={`text-xs font-medium px-2 py-1.5 rounded-lg flex-1 ${matiereColors[c.matiere] ?? "bg-gray-100 text-gray-600"}`}>
                  {c.matiere}
                </span>
                <span className="text-xs text-gray-400 shrink-0">{c.salle}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chatbot */}
        <div className="card flex flex-col h-80">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center text-lg">🤖</div>
            <div>
              <h2 className="font-bold text-sm">Assistant école</h2>
              <p className="text-xs text-violet-600">Réponses contextualisées</p>
            </div>
          </div>

          <div ref={chatRef} className="flex-1 space-y-2 overflow-y-auto mb-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${m.from === "user" ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick questions */}
          <div className="flex gap-1 flex-wrap mb-2">
            {["Présence aujourd'hui ?", "Paiements en retard ?", "Dernière note ?"].map((q) => (
              <button key={q} onClick={() => sendMessage(q)} className="text-xs bg-violet-50 text-violet-700 border border-violet-200 px-2 py-1 rounded-lg hover:bg-violet-100 transition-colors">
                {q}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Écrire un message..."
              className="flex-1 text-xs border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            <button onClick={() => sendMessage()} className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 rounded-xl transition-colors">
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Events */}
      {data.evenements?.length > 0 && (
        <div className="card">
          <SectionHeader title="Prochains événements" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {data.evenements.map((ev: any) => (
              <div key={ev.id} className="bg-violet-50 rounded-xl p-3">
                <p className="text-sm font-semibold text-violet-800">{ev.titre}</p>
                <p className="text-xs text-violet-600 mt-1 flex items-center gap-1">
                  <Clock size={10} />{new Date(ev.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
