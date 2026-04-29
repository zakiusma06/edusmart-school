import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  let parentId = req.nextUrl.searchParams.get("parentId");
  const email = req.nextUrl.searchParams.get("email");

  if (!parentId && email) {
    const user = await prisma.user.findUnique({ where: { email }, include: { parent: true } });
    parentId = user?.parent?.id ?? null;
  }
  if (!parentId) return NextResponse.json({ error: "parentId requis" }, { status: 400 });

  const today = new Date().toISOString().split("T")[0];

  const eleves = await prisma.eleve.findMany({
    where: { parentId },
    include: {
      classe: {
        include: {
          cours: { orderBy: [{ jour: "asc" }, { heureDebut: "asc" }] },
        },
      },
      notes: { orderBy: { date: "desc" }, take: 10 },
      absences: { orderBy: { date: "desc" } },
      paiements: { orderBy: { mois: "asc" } },
    },
  });

  const enfants = eleves.map((e) => {
    const moy = e.notes.length > 0 ? (e.notes.reduce((s, n) => s + n.valeur, 0) / e.notes.length) : null;
    const presenceAujourdhui = !e.absences.some((a) => a.date === today);
    const paiementEnRetard = e.paiements.filter((p) => p.statut === "en_retard").length;
    const absencesNonJustifiees = e.absences.filter((a) => !a.justifiee).length;

    return {
      id: e.id,
      nom: e.nom,
      prenom: e.prenom,
      classe: e.classe.nom,
      classeId: e.classeId,
      presenceAujourdhui,
      moyenne: moy ? Number(moy.toFixed(1)) : null,
      notes: e.notes,
      absences: e.absences,
      paiements: e.paiements,
      paiementEnRetard,
      absencesNonJustifiees,
      cours: e.classe.cours,
    };
  });

  const evenements = await prisma.evenement.findMany({ orderBy: { date: "asc" }, take: 4 });

  return NextResponse.json({ enfants, evenements });
}
