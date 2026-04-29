import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  let profId = req.nextUrl.searchParams.get("profId");
  const email = req.nextUrl.searchParams.get("email");

  if (!profId && email) {
    const user = await prisma.user.findUnique({ where: { email }, include: { prof: true } });
    profId = user?.prof?.id ?? null;
  }
  if (!profId) return NextResponse.json({ error: "profId requis" }, { status: 400 });

  const today = new Date().toISOString().split("T")[0];
  const dayNames = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const todayName = dayNames[new Date().getDay()];

  const [coursAujourdhui, devoirsACorreger, notesRecentes, absencesToday, classes] = await Promise.all([
    prisma.cours.findMany({
      where: { profId, jour: todayName },
      include: { classe: { include: { _count: { select: { eleves: true } } } } },
      orderBy: { heureDebut: "asc" },
    }),
    prisma.note.groupBy({
      by: ["matiere"],
      where: { profId },
      _count: { id: true },
    }),
    prisma.note.findMany({
      where: { profId },
      take: 8,
      orderBy: { date: "desc" },
      include: { eleve: { include: { classe: true } } },
    }),
    prisma.absence.findMany({
      where: { date: today, eleve: { classe: { cours: { some: { profId } } } } },
      include: { eleve: { include: { classe: true } } },
    }),
    prisma.classe.findMany({
      where: { profId },
      include: {
        _count: { select: { eleves: true } },
      },
    }),
  ]);

  // Build absents-per-class map from absencesToday
  const absentsParClasse: Record<string, number> = {};
  absencesToday.forEach((a) => {
    const cid = a.eleve.classeId;
    absentsParClasse[cid] = (absentsParClasse[cid] ?? 0) + 1;
  });

  // AI: detect students at risk in prof's classes
  const elevesRisque = await prisma.eleve.findMany({
    where: { classe: { profId } },
    include: { notes: { where: { profId } }, absences: true, classe: true },
  });

  const aRisque = elevesRisque
    .filter((e) => {
      const moy = e.notes.length > 0 ? e.notes.reduce((s, n) => s + n.valeur, 0) / e.notes.length : null;
      return (moy !== null && moy < 10) || e.absences.filter((a) => !a.justifiee).length >= 2;
    })
    .slice(0, 3)
    .map((e) => {
      const moy = e.notes.length > 0 ? (e.notes.reduce((s, n) => s + n.valeur, 0) / e.notes.length).toFixed(1) : null;
      return {
        id: e.id,
        nom: `${e.prenom} ${e.nom}`,
        classe: e.classe.nom,
        moyenne: moy,
        absencesNonJustifiees: e.absences.filter((a) => !a.justifiee).length,
        suggestion: moy && Number(moy) < 8 ? "Rencontre parents urgente" : moy && Number(moy) < 10 ? "Révision + devoir supplémentaire" : "Suivi des absences",
      };
    });

  return NextResponse.json({
    coursAujourdhui: coursAujourdhui.map((c) => ({
      id: c.id,
      matiere: c.matiere,
      classe: c.classe.nom,
      classeId: c.classeId,
      totalEleves: c.classe._count.eleves,
      heureDebut: c.heureDebut,
      heureFin: c.heureFin,
      salle: c.salle,
      jour: c.jour,
    })),
    notesRecentes,
    absencesToday: absencesToday.length,
    classes: classes.map((c) => ({
      id: c.id,
      nom: c.nom,
      totalEleves: c._count.eleves,
      absentsAujourdhui: absentsParClasse[c.id] ?? 0,
    })),
    elevesArisque: aRisque,
  });
}
