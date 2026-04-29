import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const today = new Date().toISOString().split("T")[0];

  const [totalEleves, totalAbsences, absencesNonJustifiees, absencesAujourdhui,
    paiementsEnRetard, paiementsTotal, inventaireBas, notesRecentes, classes, evenements] =
    await Promise.all([
      prisma.eleve.count(),
      prisma.absence.count(),
      prisma.absence.count({ where: { justifiee: false } }),
      prisma.absence.count({ where: { date: today } }),
      prisma.paiement.count({ where: { statut: "en_retard" } }),
      prisma.paiement.aggregate({ where: { statut: "payé" }, _sum: { montant: true } }),
      prisma.inventaire.count({ where: { statut: "bas" } }),
      prisma.note.findMany({
        take: 5, orderBy: { date: "desc" },
        include: {
          eleve: { include: { classe: { select: { nom: true } } } },
          prof: { include: { user: { select: { nom: true, prenom: true } } } },
        },
      }),
      prisma.classe.findMany({
        include: {
          prof: { include: { user: { select: { nom: true, prenom: true } } } },
          _count: { select: { eleves: true } },
        },
        orderBy: { nom: "asc" },
      }),
      prisma.evenement.findMany({ orderBy: { date: "asc" }, take: 4 }),
    ]);

  // Count today absences per class manually
  const absencesTodayAll = await prisma.absence.findMany({
    where: { date: today },
    include: { eleve: { select: { classeId: true } } },
  });
  const absencesByClasse: Record<string, number> = {};
  for (const a of absencesTodayAll) {
    absencesByClasse[a.eleve.classeId] = (absencesByClasse[a.eleve.classeId] ?? 0) + 1;
  }

  const tauxAbsenteisme =
    totalEleves > 0 ? ((totalAbsences / (totalEleves * 5)) * 100).toFixed(1) : "0";

  // Students at risk
  const elevesAll = await prisma.eleve.findMany({
    include: {
      absences: { where: { justifiee: false } },
      notes: true,
      classe: { select: { nom: true } },
    },
  });

  const aRisque = elevesAll
    .filter((e) => {
      const moy = e.notes.length > 0 ? e.notes.reduce((s, n) => s + n.valeur, 0) / e.notes.length : null;
      return e.absences.length >= 2 || (moy !== null && moy < 10);
    })
    .slice(0, 3)
    .map((e) => {
      const moy = e.notes.length > 0 ? (e.notes.reduce((s, n) => s + n.valeur, 0) / e.notes.length).toFixed(1) : null;
      return {
        id: e.id,
        nom: `${e.prenom} ${e.nom}`,
        classe: e.classe.nom,
        absences: e.absences.length,
        moyenne: moy,
        raison: moy && Number(moy) < 10 ? "Moyenne faible" : "Absences répétées",
      };
    });

  return NextResponse.json({
    totalEleves,
    tauxAbsenteisme,
    absencesNonJustifiees,
    absencesAujourdhui,
    paiementsEnRetard,
    revenusTotal: paiementsTotal._sum.montant ?? 0,
    inventaireBas,
    notesRecentes,
    classes: classes.map((c) => ({
      id: c.id,
      nom: c.nom,
      niveau: c.niveau,
      totalEleves: c._count.eleves,
      absentsAujourdhui: absencesByClasse[c.id] ?? 0,
      prof: c.prof ? `${c.prof.user.prenom} ${c.prof.user.nom}` : "Non assigné",
    })),
    elevesArisque: aRisque,
    evenements,
  });
}
