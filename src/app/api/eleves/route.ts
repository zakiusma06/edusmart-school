import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get("q") ?? "";
  const classeId = req.nextUrl.searchParams.get("classeId");

  const eleves = await prisma.eleve.findMany({
    where: {
      ...(classeId ? { classeId } : {}),
      ...(search
        ? {
            OR: [
              { nom: { contains: search } },
              { prenom: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      classe: true,
      parent: { include: { user: { select: { nom: true, prenom: true, email: true } } } },
      notes: true,
      absences: true,
      paiements: true,
    },
    orderBy: { nom: "asc" },
  });
  return NextResponse.json(eleves);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { nom, prenom, dateNaissance, classeId, parentEmail } = body;

  if (!nom || !prenom || !dateNaissance || !classeId) {
    return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
  }

  let parentId: string | undefined;
  if (parentEmail) {
    const parentUser = await prisma.user.findUnique({
      where: { email: parentEmail },
      include: { parent: true },
    });
    parentId = parentUser?.parent?.id;
  }

  const eleve = await prisma.eleve.create({
    data: { nom, prenom, dateNaissance, classeId, parentId },
    include: { classe: true },
  });

  return NextResponse.json(eleve, { status: 201 });
}
