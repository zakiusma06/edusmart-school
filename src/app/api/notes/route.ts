import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const classeId = req.nextUrl.searchParams.get("classeId");
  const eleveId = req.nextUrl.searchParams.get("eleveId");
  const profId = req.nextUrl.searchParams.get("profId");

  const notes = await prisma.note.findMany({
    where: {
      ...(eleveId ? { eleveId } : {}),
      ...(profId ? { profId } : {}),
      ...(classeId ? { eleve: { classeId } } : {}),
    },
    include: {
      eleve: { include: { classe: true } },
      prof: { include: { user: { select: { nom: true, prenom: true } } } },
    },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(notes);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { eleveId, matiere, valeur, sur, type, date, commentaire, profId } = body;
  if (!eleveId || !matiere || valeur === undefined || !type || !date) {
    return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
  }
  const note = await prisma.note.create({
    data: { eleveId, matiere, valeur: Number(valeur), sur: Number(sur ?? 20), type, date, commentaire, profId },
    include: { eleve: { include: { classe: true } } },
  });
  return NextResponse.json(note, { status: 201 });
}
