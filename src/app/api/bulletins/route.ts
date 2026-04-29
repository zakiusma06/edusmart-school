import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const classeId = req.nextUrl.searchParams.get("classeId");

  const eleves = await prisma.eleve.findMany({
    where: classeId ? { classeId } : {},
    include: {
      classe: true,
      notes: { orderBy: { date: "desc" } },
      absences: true,
    },
    orderBy: [{ classe: { nom: "asc" } }, { nom: "asc" }],
  });

  const bulletins = eleves.map((e) => {
    const byMatiere: Record<string, number[]> = {};
    for (const n of e.notes) {
      if (!byMatiere[n.matiere]) byMatiere[n.matiere] = [];
      byMatiere[n.matiere].push((n.valeur / n.sur) * 20);
    }

    const matiereAverages = Object.entries(byMatiere).map(([matiere, vals]) => ({
      matiere,
      moyenne: Number((vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2)),
      nbNotes: vals.length,
    }));

    const generalAvg =
      matiereAverages.length > 0
        ? Number((matiereAverages.reduce((s, m) => s + m.moyenne, 0) / matiereAverages.length).toFixed(2))
        : null;

    const appreciation =
      generalAvg === null ? "Aucune note"
        : generalAvg >= 16 ? "Excellent"
        : generalAvg >= 14 ? "Très bien"
        : generalAvg >= 12 ? "Bien"
        : generalAvg >= 10 ? "Assez bien"
        : generalAvg >= 8 ? "Insuffisant"
        : "Très insuffisant";

    return {
      eleveId: e.id,
      nom: e.nom,
      prenom: e.prenom,
      classe: e.classe.nom,
      classeId: e.classeId,
      moyenneGenerale: generalAvg,
      appreciation,
      totalAbsences: e.absences.length,
      absencesNonJustifiees: e.absences.filter((a) => !a.justifiee).length,
      matieres: matiereAverages,
    };
  });

  return NextResponse.json(bulletins);
}
