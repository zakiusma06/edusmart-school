"use client";
import Link from "next/link";
import {
  GraduationCap, Users, BarChart3, Shield, Brain, Clock,
  CheckCircle, ArrowRight, Star, Globe,
} from "lucide-react";

const features = [
  { icon: Brain, title: "IA Intégrée", desc: "Génération automatique des emplois du temps et détection des élèves en difficulté.", color: "bg-purple-100 text-purple-600" },
  { icon: Users, title: "3 Portails", desc: "Dashboards distincts pour admins, professeurs et parents.", color: "bg-blue-100 text-blue-600" },
  { icon: BarChart3, title: "Analytics Avancés", desc: "Tableaux de bord en temps réel avec KPIs et alertes intelligentes.", color: "bg-green-100 text-green-600" },
  { icon: Shield, title: "Sécurisé", desc: "Données hébergées localement, conformité totale.", color: "bg-orange-100 text-orange-600" },
  { icon: Clock, title: "PWA & Notifications", desc: "Application installable sur mobile avec notifications push.", color: "bg-red-100 text-red-600" },
  { icon: Globe, title: "Bilingue FR/AR", desc: "Interface disponible en français et en arabe.", color: "bg-teal-100 text-teal-600" },
];

const roles = [
  { href: "/admin", label: "Dashboard Admin", color: "bg-blue-600 hover:bg-blue-700", icon: Shield, desc: "Gestion complète de l'établissement" },
  { href: "/prof", label: "Dashboard Prof", color: "bg-green-600 hover:bg-green-700", icon: GraduationCap, desc: "Suivi classes et élèves" },
  { href: "/parent", label: "Dashboard Parent", color: "bg-purple-600 hover:bg-purple-700", icon: Users, desc: "Suivi de votre enfant" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center">
              <GraduationCap size={20} />
            </div>
            <span className="font-bold text-lg">EduSmart</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-blue-200">
            <a href="#features" className="hover:text-white transition-colors">Fonctionnalités</a>
            <a href="#demo" className="hover:text-white transition-colors">Démo</a>
            <a href="#pricing" className="hover:text-white transition-colors">Tarifs</a>
          </nav>
          <Link href="/admin" className="bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
            Accéder <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-6">
          <Star size={12} className="fill-blue-400 text-blue-400" />
          Plateforme #1 pour écoles privées en Algérie
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          Gérez votre école<br />
          <span className="text-blue-400">intelligemment</span>
        </h1>
        <p className="text-xl text-blue-200 max-w-2xl mx-auto mb-10">
          EduSmart centralise la gestion scolaire avec l'IA : emplois du temps automatiques,
          suivi des élèves, paiements, absences et communication parents-école.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/admin" className="bg-blue-500 hover:bg-blue-400 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-lg">
            Essai gratuit <ArrowRight size={18} />
          </Link>
          <a href="#demo" className="border border-white/20 hover:bg-white/10 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors">
            Voir la démo
          </a>
        </div>
        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-blue-300">
          {["Sans carte bancaire", "14 jours d'essai", "Support inclus"].map((t) => (
            <span key={t} className="flex items-center gap-1.5"><CheckCircle size={14} className="text-green-400" />{t}</span>
          ))}
        </div>
      </section>

      {/* Demo Access */}
      <section id="demo" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">Accéder aux dashboards</h2>
          <p className="text-blue-300">Explorez chaque interface selon votre rôle</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {roles.map((r) => (
            <Link key={r.href} href={r.href} className="group bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-8 text-center transition-all hover:scale-105 hover:shadow-2xl">
              <div className={`w-16 h-16 ${r.color} rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110`}>
                <r.icon size={28} />
              </div>
              <h3 className="font-bold text-lg mb-1">{r.label}</h3>
              <p className="text-blue-300 text-sm mb-4">{r.desc}</p>
              <span className="text-blue-400 text-sm font-medium flex items-center justify-center gap-1">
                Accéder <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Tout ce dont vous avez besoin</h2>
          <p className="text-blue-300">Une plateforme complète, conçue pour la réalité des écoles algériennes</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className={`w-11 h-11 ${f.color} rounded-xl flex items-center justify-center mb-4`}>
                <f.icon size={22} />
              </div>
              <h3 className="font-bold mb-2">{f.title}</h3>
              <p className="text-blue-300 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-16 py-8 text-center text-blue-400 text-sm">
        <p>© 2026 EduSmart — Plateforme SaaS pour établissements scolaires privés · Algérie</p>
      </footer>
    </div>
  );
}
