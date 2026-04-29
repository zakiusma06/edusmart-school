import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.cours.deleteMany();
  await prisma.note.deleteMany();
  await prisma.absence.deleteMany();
  await prisma.paiement.deleteMany();
  await prisma.eleve.deleteMany();
  await prisma.matiere.deleteMany();
  await prisma.inventaire.deleteMany();
  await prisma.evenement.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.classe.deleteMany();
  await prisma.prof.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.user.deleteMany();

  const hash = (p: string) => bcrypt.hashSync(p, 10);

  // ── USERS ──────────────────────────────────────────────
  const adminUser = await prisma.user.create({
    data: { email: "admin@ecole.dz", password: hash("admin123"), nom: "Directeur", prenom: "Ali", role: "ADMIN" },
  });

  const profUser1 = await prisma.user.create({
    data: { email: "karim@ecole.dz", password: hash("prof123"), nom: "Zerrouki", prenom: "Karim", role: "PROF" },
  });
  const profUser2 = await prisma.user.create({
    data: { email: "sara@ecole.dz", password: hash("prof123"), nom: "Larbi", prenom: "Sara", role: "PROF" },
  });
  const profUser3 = await prisma.user.create({
    data: { email: "rachid@ecole.dz", password: hash("prof123"), nom: "Benkaci", prenom: "Rachid", role: "PROF" },
  });
  const profUser4 = await prisma.user.create({
    data: { email: "nadia@ecole.dz", password: hash("prof123"), nom: "Kaci", prenom: "Nadia", role: "PROF" },
  });

  const parentUser1 = await prisma.user.create({
    data: { email: "sophie@ecole.dz", password: hash("parent123"), nom: "Benali", prenom: "Sophie", role: "PARENT" },
  });
  const parentUser2 = await prisma.user.create({
    data: { email: "omar@ecole.dz", password: hash("parent123"), nom: "Cherif", prenom: "Omar", role: "PARENT" },
  });

  // ── PROFS ──────────────────────────────────────────────
  const prof1 = await prisma.prof.create({ data: { userId: profUser1.id, matiere: "Mathématiques" } });
  const prof2 = await prisma.prof.create({ data: { userId: profUser2.id, matiere: "Français" } });
  const prof3 = await prisma.prof.create({ data: { userId: profUser3.id, matiere: "Sciences" } });
  const prof4 = await prisma.prof.create({ data: { userId: profUser4.id, matiere: "Anglais" } });

  // ── PARENTS ────────────────────────────────────────────
  const parent1 = await prisma.parent.create({ data: { userId: parentUser1.id } });
  const parent2 = await prisma.parent.create({ data: { userId: parentUser2.id } });

  // ── CLASSES ────────────────────────────────────────────
  const classe4A = await prisma.classe.create({ data: { nom: "4ème A", niveau: "4ème", profId: prof1.id } });
  const classe4B = await prisma.classe.create({ data: { nom: "4ème B", niveau: "4ème", profId: prof2.id } });
  const classe3A = await prisma.classe.create({ data: { nom: "3ème A", niveau: "3ème", profId: prof3.id } });
  const classe3B = await prisma.classe.create({ data: { nom: "3ème B", niveau: "3ème", profId: prof4.id } });
  const classe5A = await prisma.classe.create({ data: { nom: "5ème A", niveau: "5ème", profId: prof1.id } });

  // ── ÉLÈVES ─────────────────────────────────────────────
  const elevesData = [
    { nom: "Benali", prenom: "Yasmine", dateNaissance: "2012-03-15", classeId: classe4A.id, parentId: parent1.id },
    { nom: "Benali", prenom: "Amine", dateNaissance: "2013-07-22", classeId: classe3A.id, parentId: parent1.id },
    { nom: "Cherif", prenom: "Adam", dateNaissance: "2012-11-08", classeId: classe4A.id, parentId: parent2.id },
    { nom: "Amri", prenom: "Fatima", dateNaissance: "2011-05-30", classeId: classe4A.id },
    { nom: "Bakkari", prenom: "Ahmed", dateNaissance: "2011-09-12", classeId: classe4B.id },
    { nom: "Lounis", prenom: "Meriem", dateNaissance: "2012-01-25", classeId: classe4B.id },
    { nom: "Selmani", prenom: "Omar", dateNaissance: "2010-04-18", classeId: classe3A.id },
    { nom: "Haroun", prenom: "Lina", dateNaissance: "2011-12-03", classeId: classe3B.id },
    { nom: "Ziani", prenom: "Kamel", dateNaissance: "2012-06-14", classeId: classe3B.id },
    { nom: "Meziani", prenom: "Rania", dateNaissance: "2010-08-27", classeId: classe5A.id },
    { nom: "Aït Ahmed", prenom: "Bilal", dateNaissance: "2010-02-11", classeId: classe5A.id },
    { nom: "Boudiaf", prenom: "Selma", dateNaissance: "2012-10-05", classeId: classe4A.id },
    { nom: "Ferhat", prenom: "Nassim", dateNaissance: "2011-07-19", classeId: classe4B.id },
    { nom: "Khelil", prenom: "Asma", dateNaissance: "2012-04-28", classeId: classe3A.id },
    { nom: "Benouali", prenom: "Yacine", dateNaissance: "2011-11-15", classeId: classe3B.id },
  ];

  const eleves = await Promise.all(elevesData.map((e) => prisma.eleve.create({ data: e })));

  // ── MATIÈRES ───────────────────────────────────────────
  await prisma.matiere.createMany({
    data: [
      { nom: "Mathématiques", heuresParSemaine: 6, priorite: "haute" },
      { nom: "Français", heuresParSemaine: 5, priorite: "haute" },
      { nom: "Sciences", heuresParSemaine: 3, priorite: "moyenne" },
      { nom: "Histoire-Géo", heuresParSemaine: 3, priorite: "moyenne" },
      { nom: "Anglais", heuresParSemaine: 3, priorite: "moyenne" },
      { nom: "Physique", heuresParSemaine: 2, priorite: "basse" },
      { nom: "Sport", heuresParSemaine: 2, priorite: "basse" },
      { nom: "Musique", heuresParSemaine: 1, priorite: "basse" },
    ],
  });

  // ── COURS (Emploi du temps) ────────────────────────────
  const coursData = [
    // 4ème A
    { classeId: classe4A.id, profId: prof1.id, matiere: "Mathématiques", jour: "Lundi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 3" },
    { classeId: classe4A.id, profId: prof2.id, matiere: "Français", jour: "Lundi", heureDebut: "10:00", heureFin: "11:30", salle: "Salle 5" },
    { classeId: classe4A.id, profId: prof3.id, matiere: "Sciences", jour: "Lundi", heureDebut: "13:30", heureFin: "15:00", salle: "Labo 1" },
    { classeId: classe4A.id, profId: prof4.id, matiere: "Anglais", jour: "Mardi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 2" },
    { classeId: classe4A.id, profId: prof1.id, matiere: "Mathématiques", jour: "Mardi", heureDebut: "10:00", heureFin: "11:30", salle: "Salle 3" },
    { classeId: classe4A.id, profId: prof2.id, matiere: "Français", jour: "Mercredi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 5" },
    { classeId: classe4A.id, profId: prof1.id, matiere: "Mathématiques", jour: "Jeudi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 3" },
    { classeId: classe4A.id, profId: prof3.id, matiere: "Sciences", jour: "Jeudi", heureDebut: "10:00", heureFin: "11:30", salle: "Labo 1" },
    { classeId: classe4A.id, profId: prof4.id, matiere: "Anglais", jour: "Vendredi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 2" },
    // 4ème B
    { classeId: classe4B.id, profId: prof2.id, matiere: "Français", jour: "Lundi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 5" },
    { classeId: classe4B.id, profId: prof1.id, matiere: "Mathématiques", jour: "Mardi", heureDebut: "13:30", heureFin: "15:00", salle: "Salle 3" },
    { classeId: classe4B.id, profId: prof4.id, matiere: "Anglais", jour: "Mercredi", heureDebut: "10:00", heureFin: "11:30", salle: "Salle 2" },
    // 3ème A
    { classeId: classe3A.id, profId: prof1.id, matiere: "Mathématiques", jour: "Lundi", heureDebut: "13:30", heureFin: "15:00", salle: "Salle 3" },
    { classeId: classe3A.id, profId: prof2.id, matiere: "Français", jour: "Mardi", heureDebut: "08:00", heureFin: "09:30", salle: "Salle 5" },
    { classeId: classe3A.id, profId: prof4.id, matiere: "Anglais", jour: "Jeudi", heureDebut: "13:30", heureFin: "15:00", salle: "Salle 2" },
  ];
  await prisma.cours.createMany({ data: coursData });

  // ── NOTES ──────────────────────────────────────────────
  const today = new Date().toISOString().split("T")[0];
  const notesData = [
    { eleveId: eleves[0].id, profId: prof1.id, matiere: "Mathématiques", valeur: 16, sur: 20, type: "Devoir", date: "2026-04-02", commentaire: "Très bon travail" },
    { eleveId: eleves[0].id, profId: prof2.id, matiere: "Français", valeur: 14, sur: 20, type: "Contrôle", date: "2026-04-10" },
    { eleveId: eleves[0].id, profId: prof4.id, matiere: "Anglais", valeur: 15, sur: 20, type: "Contrôle", date: "2026-04-18" },
    { eleveId: eleves[2].id, profId: prof1.id, matiere: "Mathématiques", valeur: 11, sur: 20, type: "Contrôle", date: "2026-04-02" },
    { eleveId: eleves[2].id, profId: prof2.id, matiere: "Français", valeur: 13, sur: 20, type: "Devoir", date: "2026-04-10" },
    { eleveId: eleves[3].id, profId: prof1.id, matiere: "Mathématiques", valeur: 18, sur: 20, type: "Devoir", date: "2026-04-02" },
    { eleveId: eleves[3].id, profId: prof2.id, matiere: "Français", valeur: 17, sur: 20, type: "Contrôle", date: "2026-04-12" },
    { eleveId: eleves[6].id, profId: prof1.id, matiere: "Mathématiques", valeur: 7, sur: 20, type: "Devoir", date: "2026-04-05", commentaire: "Difficultés constatées" },
    { eleveId: eleves[7].id, profId: prof1.id, matiere: "Mathématiques", valeur: 8, sur: 20, type: "Contrôle", date: "2026-04-08" },
    { eleveId: eleves[1].id, profId: prof3.id, matiere: "Sciences", valeur: 13, sur: 20, type: "Devoir", date: "2026-04-15" },
    { eleveId: eleves[4].id, profId: prof1.id, matiere: "Mathématiques", valeur: 12, sur: 20, type: "Devoir", date: "2026-04-20" },
    { eleveId: eleves[5].id, profId: prof2.id, matiere: "Français", valeur: 15, sur: 20, type: "Contrôle", date: "2026-04-22" },
  ];
  await prisma.note.createMany({ data: notesData });

  // ── ABSENCES ───────────────────────────────────────────
  await prisma.absence.createMany({
    data: [
      { eleveId: eleves[0].id, date: "2026-04-04", matiere: "Sciences", justifiee: true, justification: "Certificat médical" },
      { eleveId: eleves[0].id, date: "2026-04-12", matiere: "Sport", justifiee: false },
      { eleveId: eleves[2].id, date: "2026-04-10", matiere: "Mathématiques", justifiee: false },
      { eleveId: eleves[2].id, date: "2026-04-17", matiere: "Français", justifiee: false },
      { eleveId: eleves[6].id, date: "2026-04-08", matiere: "Anglais", justifiee: true, justification: "Maladie" },
      { eleveId: eleves[6].id, date: "2026-04-15", matiere: "Sciences", justifiee: false },
      { eleveId: eleves[6].id, date: "2026-04-22", matiere: "Mathématiques", justifiee: false },
      { eleveId: eleves[7].id, date: "2026-04-09", matiere: "Sport", justifiee: false },
      { eleveId: eleves[9].id, date: "2026-04-20", matiere: "Français", justifiee: true, justification: "Rendez-vous médical" },
      { eleveId: eleves[3].id, date: today, matiere: "Anglais", justifiee: false },
      { eleveId: eleves[11].id, date: today, matiere: "Sciences", justifiee: false },
    ],
  });

  // ── PAIEMENTS ──────────────────────────────────────────
  const paiementsData = eleves.flatMap((e) => [
    { eleveId: e.id, montant: 10000, mois: "Février 2026", statut: "payé", datePaiement: "2026-02-03" },
    { eleveId: e.id, montant: 10000, mois: "Mars 2026", statut: "payé", datePaiement: "2026-03-02" },
    {
      eleveId: e.id,
      montant: 10000,
      mois: "Avril 2026",
      statut: [eleves[2].id, eleves[6].id, eleves[7].id, eleves[9].id].includes(e.id) ? "en_retard" : "payé",
      datePaiement: [eleves[2].id, eleves[6].id, eleves[7].id, eleves[9].id].includes(e.id) ? null : "2026-04-01",
    },
    { eleveId: e.id, montant: 10000, mois: "Mai 2026", statut: "en_attente", datePaiement: null },
  ]);
  await prisma.paiement.createMany({ data: paiementsData });

  // ── INVENTAIRE ─────────────────────────────────────────
  await prisma.inventaire.createMany({
    data: [
      { produit: "Craies blanches", categorie: "Fournitures", quantite: 12, quantiteMin: 20, statut: "bas" },
      { produit: "Papier A4", categorie: "Fournitures", quantite: 50, quantiteMin: 30, statut: "normal" },
      { produit: "Stylos rouges", categorie: "Fournitures", quantite: 8, quantiteMin: 15, statut: "bas" },
      { produit: "Ballon de foot", categorie: "Sport", quantite: 3, quantiteMin: 5, statut: "bas" },
      { produit: "Désinfectant", categorie: "Hygiène", quantite: 5, quantiteMin: 10, expiration: "2026-06-01", statut: "bas" },
      { produit: "Tableaux blancs", categorie: "Mobilier", quantite: 12, quantiteMin: 10, statut: "normal" },
      { produit: "Gel hydroalcoolique", categorie: "Hygiène", quantite: 20, quantiteMin: 15, expiration: "2026-05-15", statut: "normal" },
    ],
  });

  // ── ÉVÉNEMENTS ─────────────────────────────────────────
  await prisma.evenement.createMany({
    data: [
      { titre: "Sortie Zoo d'Alger", description: "Sortie pédagogique pour les 4ème", date: "2026-04-30", type: "sortie" },
      { titre: "Réunion parents-professeurs", description: "Bilan trimestriel", date: "2026-04-30", type: "reunion" },
      { titre: "Examens trimestriels", description: "Épreuves de fin de trimestre", date: "2026-05-15", type: "examen" },
      { titre: "Fête de l'école", description: "Cérémonie annuelle de l'école", date: "2026-06-20", type: "evenement" },
    ],
  });

  console.log("✅ Seed completed!");
  console.log("\n📋 Comptes de connexion:");
  console.log("  Admin  : admin@ecole.dz  / admin123");
  console.log("  Prof   : karim@ecole.dz  / prof123");
  console.log("  Parent : sophie@ecole.dz / parent123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
