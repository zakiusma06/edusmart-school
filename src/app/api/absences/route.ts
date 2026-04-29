import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const classeId = req.nextUrl.searchParams.get("classeId");
  const eleveId = req.nextUrl.searchParams.get("eleveId");
  const date = req.nextUrl.searchParams.get("date");

  const absences = await prisma.absence.findMany({
    where: {
      ...(eleveId ? { eleveId } : {}),
      ...(date ? { date } : {}),
      ...(classeId ? { eleve: { classeId } } : {}),
    },
    include: {
      eleve: { include: { classe: true } },
    },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(absences);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { eleveId, date, matiere } = body;
  if (!eleveId || !date || !matiere) {
    return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
  }

  const existing = await prisma.absence.findFirst({ where: { eleveId, date, matiere } });
  if (existing) return NextResponse.json(existing);

  const absence = await prisma.absence.create({
    data: { eleveId, date, matiere, justifiee: false },
    include: { eleve: { include: { classe: true } } },
  });
  return NextResponse.json(absence, { status: 201 });
}
