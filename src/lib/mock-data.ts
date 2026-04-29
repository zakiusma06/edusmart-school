export const adminStats = {
  eleves: { value: 1256, change: "+12 ce mois" },
  absenteisme: { value: "8.2%", change: "-0.4% vs mois dernier" },
  revenus: { value: "245 000 DA", change: "+18% vs mois dernier" },
  paiementsAttente: { value: 32, change: "8 alertes inventaire" },
};

export const adminAlerts = [
  { id: 1, type: "danger", label: "5 paiements en retard", icon: "💳", link: "/admin/finances" },
  { id: 2, type: "warning", label: "3 absences non justifiées", icon: "📋", link: "/admin/absences" },
  { id: 3, type: "warning", label: "2 convocations à valider", icon: "📢", link: "/admin/convocations" },
  { id: 4, type: "danger", label: "4 produits bientôt expirés", icon: "📦", link: "/admin/inventaire" },
];

export const recentActivity = [
  { id: 1, action: "Paiement reçu", detail: "Benali Yasmine — 10 000 DA", time: "il y a 5 min", color: "green" },
  { id: 2, action: "Absence signalée", detail: "Cherif Adam — 4ème A", time: "il y a 12 min", color: "red" },
  { id: 3, action: "Convocation envoyée", detail: "Bakkari Ahmed — Parents", time: "il y a 30 min", color: "orange" },
  { id: 4, action: "Document généré", detail: "Certificat scolarité — Amri Fatima", time: "il y a 1h", color: "blue" },
  { id: 5, action: "Absence justifiée", detail: "Lounis Meriem — certificat médical", time: "il y a 2h", color: "green" },
];

export const classes = [
  { id: 1, nom: "4ème A", eleves: 32, prof: "M. Karim Z.", absentsAujourdhui: 2 },
  { id: 2, nom: "4ème B", eleves: 30, prof: "Mme. Sara L.", absentsAujourdhui: 1 },
  { id: 3, nom: "3ème A", eleves: 28, prof: "M. Rachid B.", absentsAujourdhui: 3 },
  { id: 4, nom: "3ème B", eleves: 31, prof: "Mme. Nadia K.", absentsAujourdhui: 0 },
  { id: 5, nom: "5ème A", eleves: 27, prof: "M. Bilal M.", absentsAujourdhui: 1 },
  { id: 6, nom: "5ème B", eleves: 29, prof: "Mme. Houda A.", absentsAujourdhui: 2 },
];

export const elevesRisque = [
  { id: 1, nom: "Selmani Amine", classe: "4ème A", moyenne: 7.2, raison: "Baisse soudaine des notes" },
  { id: 2, nom: "Haroun Lina", classe: "3ème B", moyenne: 8.1, raison: "Absences répétées" },
  { id: 3, nom: "Ziani Omar", classe: "5ème A", moyenne: 6.8, raison: "Difficultés en mathématiques" },
];

export const revenusData = [
  { mois: "Oct", montant: 180000 },
  { mois: "Nov", montant: 210000 },
  { mois: "Déc", montant: 195000 },
  { mois: "Jan", montant: 230000 },
  { mois: "Fév", montant: 215000 },
  { mois: "Mar", montant: 245000 },
];

export const absencesData = [
  { jour: "Lun", absences: 12 },
  { jour: "Mar", absences: 8 },
  { jour: "Mer", absences: 15 },
  { jour: "Jeu", absences: 6 },
  { jour: "Ven", absences: 10 },
];

// PROF DATA
export const profData = {
  nom: "M. Karim Zerrouki",
  matiere: "Mathématiques",
  coursAujourdhui: [
    { heure: "08:00 - 09:30", classe: "4ème A", matiere: "Mathématiques", salle: "Salle 3" },
    { heure: "10:00 - 11:30", classe: "3ème B", matiere: "Mathématiques", salle: "Salle 7" },
    { heure: "13:30 - 15:00", classe: "4ème B", matiere: "Mathématiques", salle: "Salle 3" },
  ],
  devoirsACorreger: [
    { titre: "Devoir 2 — Équations", classe: "4ème A", rendu: 28, total: 32, date: "18/04/2026" },
    { titre: "Contrôle — Géométrie", classe: "3ème B", rendu: 25, total: 30, date: "20/04/2026" },
  ],
};

export const profAbsences = [
  { classe: "4ème A", absents: 2, total: 32 },
  { classe: "4ème B", absents: 1, total: 30 },
  { classe: "3ème A", absents: 3, total: 28 },
];

export const notesRecentes = [
  { eleve: "Benali Yasmine", classe: "4ème A", note: 16, sur: 20, type: "Devoir", date: "24/04" },
  { eleve: "Cherif Adam", classe: "4ème A", note: 11, sur: 20, type: "Contrôle", date: "24/04" },
  { eleve: "Amri Fatima", classe: "3ème B", note: 18, sur: 20, type: "Participation", date: "23/04" },
  { eleve: "Bakkari Ahmed", classe: "3ème B", note: 8, sur: 20, type: "Devoir", date: "22/04" },
];

// PARENT DATA
export const parentData = {
  parent: "Mme. Sophie Benali",
  enfant: {
    nom: "Yasmine Benali",
    classe: "4ème A",
    photo: null,
    statutAujourdhui: "present",
    moyenne: 14.6,
    rang: 5,
    totalEleves: 28,
    evolution: +0.8,
  },
};

export const parentNotes = [
  { matiere: "Mathématiques", note: 16, date: "02/04/2026", type: "Devoir", justifiee: true },
  { matiere: "Français", note: 14, date: "10/04/2026", type: "Contrôle", justifiee: true },
  { matiere: "Anglais", note: 15, date: "18/04/2026", type: "Contrôle", justifiee: true },
];

export const parentAbsences = [
  { date: "04/04/2026", matiere: "Sciences", justifiee: true },
  { date: "12/04/2026", matiere: "Sport", justifiee: false },
];

export const parentPaiements = [
  { mois: "Février 2026", montant: 10000, statut: "payé", date: "02/02/2026" },
  { mois: "Mars 2026", montant: 10000, statut: "payé", date: "01/03/2026" },
  { mois: "Avril 2026", montant: 10000, statut: "en retard", date: null },
];

export const emploiDuTemps = {
  "Lundi": [
    { heure: "08:00", matiere: "Mathématiques", prof: "M. Karim Z.", salle: "Salle 3" },
    { heure: "10:00", matiere: "Français", prof: "Mme. Sara L.", salle: "Salle 5" },
    { heure: "13:30", matiere: "Sciences", prof: "M. Rachid B.", salle: "Labo 1" },
    { heure: "15:00", matiere: "Sport", prof: "M. Bilal M.", salle: "Gymnase" },
  ],
  "Mardi": [
    { heure: "08:00", matiere: "Anglais", prof: "Mme. Nadia K.", salle: "Salle 2" },
    { heure: "09:30", matiere: "Histoire-Géo", prof: "Mme. Houda A.", salle: "Salle 8" },
    { heure: "13:30", matiere: "Mathématiques", prof: "M. Karim Z.", salle: "Salle 3" },
  ],
  "Mercredi": [
    { heure: "08:00", matiere: "Français", prof: "Mme. Sara L.", salle: "Salle 5" },
    { heure: "10:00", matiere: "Physique", prof: "M. Yacine O.", salle: "Labo 2" },
  ],
  "Jeudi": [
    { heure: "08:00", matiere: "Mathématiques", prof: "M. Karim Z.", salle: "Salle 3" },
    { heure: "09:30", matiere: "Sciences", prof: "M. Rachid B.", salle: "Labo 1" },
    { heure: "13:30", matiere: "Anglais", prof: "Mme. Nadia K.", salle: "Salle 2" },
    { heure: "15:00", matiere: "Musique", prof: "Mme. Lina S.", salle: "Salle 10" },
  ],
  "Vendredi": [
    { heure: "08:00", matiere: "Histoire-Géo", prof: "Mme. Houda A.", salle: "Salle 8" },
    { heure: "09:30", matiere: "Physique", prof: "M. Yacine O.", salle: "Labo 2" },
  ],
};

export const chatbotExamples = [
  "Mon enfant est-il présent aujourd'hui ?",
  "Quel est le paiement restant pour ce mois ?",
  "Quand est le prochain événement scolaire ?",
  "Comment contacter le professeur principal ?",
];
