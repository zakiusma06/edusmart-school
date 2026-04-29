import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
const SLOTS = [
  { id: 0, start: "08:00", end: "09:30" },
  { id: 1, start: "10:00", end: "11:30" },
  { id: 2, start: "13:30", end: "15:00" },
  { id: 3, start: "15:00", end: "16:30" },
];
const MORNING_SLOTS = [0, 1];
const AFTERNOON_SLOTS = [2, 3];
const SALLES = ["Salle 1", "Salle 2", "Salle 3", "Salle 4", "Salle 5", "Labo 1", "Labo 2", "Gymnase"];

interface Slot {
  jour: string;
  heureDebut: string;
  heureFin: string;
  salle: string;
}

interface Assignment {
  classeId: string;
  profId: string;
  matiere: string;
  jour: string;
  heureDebut: string;
  heureFin: string;
  salle: string;
}

export async function POST() {
  // Load all data
  const [classes, profs, matieres] = await Promise.all([
    prisma.classe.findMany({ include: { _count: { select: { eleves: true } } } }),
    prisma.prof.findMany({ include: { user: { select: { nom: true, prenom: true } } } }),
    prisma.matiere.findMany({ orderBy: { priorite: "asc" } }),
  ]);

  // Map prof to matiere
  const profByMatiere: Record<string, string> = {};
  for (const prof of profs) {
    profByMatiere[prof.matiere] = prof.id;
  }

  // Track occupation: profId -> Set of "jour-slotId"
  const profOccupe: Record<string, Set<string>> = {};
  const salleOccupee: Record<string, Set<string>> = {};
  profs.forEach((p) => (profOccupe[p.id] = new Set()));
  SALLES.forEach((s) => (salleOccupee[s] = new Set()));

  const assignments: Assignment[] = [];
  const log: string[] = [];

  // Priority order: haute first (math, french), then moyenne, then basse
  const prioriteOrder: Record<string, number> = { haute: 1, moyenne: 2, basse: 3 };
  const sortedMatieres = [...matieres].sort((a, b) => prioriteOrder[a.priorite] - prioriteOrder[b.priorite]);

  for (const classe of classes) {
    const classeOccupe: Set<string> = new Set();

    for (const matiere of sortedMatieres) {
      const profId = profByMatiere[matiere.nom];
      if (!profId) continue; // no prof for this subject

      let hoursLeft = matiere.heuresParSemaine;
      // Max 2 sessions per day for same class/subject
      const sessionsParJour: Record<string, number> = {};

      // Prefer morning for high priority subjects
      const slotOrder =
        matiere.priorite === "haute"
          ? [...MORNING_SLOTS, ...AFTERNOON_SLOTS]
          : matiere.priorite === "basse"
          ? [...AFTERNOON_SLOTS, ...MORNING_SLOTS]
          : [...MORNING_SLOTS, ...AFTERNOON_SLOTS];

      for (const day of DAYS) {
        if (hoursLeft <= 0) break;
        if ((sessionsParJour[day] ?? 0) >= 2) continue;

        for (const slotId of slotOrder) {
          if (hoursLeft <= 0) break;
          const slot = SLOTS[slotId];
          const key = `${day}-${slotId}`;

          const classeConflict = classeOccupe.has(key);
          const profConflict = profOccupe[profId]?.has(key);

          if (classeConflict || profConflict) continue;

          // Find available salle
          const salle = SALLES.find((s) => !salleOccupee[s]?.has(key)) ?? "Salle 1";

          // Assign
          classeOccupe.add(key);
          profOccupe[profId].add(key);
          salleOccupee[salle].add(key);
          sessionsParJour[day] = (sessionsParJour[day] ?? 0) + 1;

          assignments.push({
            classeId: classe.id,
            profId,
            matiere: matiere.nom,
            jour: day,
            heureDebut: slot.start,
            heureFin: slot.end,
            salle,
          });

          log.push(`✓ ${classe.nom} | ${matiere.nom} | ${day} ${slot.start} | ${salle}`);
          hoursLeft--;
          break;
        }
      }

      if (hoursLeft > 0) {
        log.push(`⚠ ${classe.nom} | ${matiere.nom} : ${hoursLeft} heure(s) non placée(s)`);
      }
    }
  }

  // Save to DB (replace existing)
  await prisma.cours.deleteMany();
  await prisma.cours.createMany({ data: assignments });

  const saved = await prisma.cours.findMany({
    include: {
      classe: true,
      prof: { include: { user: { select: { nom: true, prenom: true } } } },
    },
    orderBy: [{ classeId: "asc" }, { jour: "asc" }, { heureDebut: "asc" }],
  });

  return NextResponse.json({
    ok: true,
    stats: {
      totalCours: assignments.length,
      classes: classes.length,
      profs: profs.length,
      conflicts: 0,
    },
    log,
    cours: saved,
  });
}
