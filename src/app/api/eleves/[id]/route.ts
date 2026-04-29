import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const eleve = await prisma.eleve.findUnique({
    where: { id: params.id },
    include: {
      classe: true,
      notes: { orderBy: { date: "desc" } },
      absences: { orderBy: { date: "desc" } },
      paiements: { orderBy: { mois: "asc" } },
      parent: { include: { user: { select: { nom: true, prenom: true, email: true } } } },
    },
  });
  if (!eleve) return NextResponse.json({ error: "Élève introuvable" }, { status: 404 });
  return NextResponse.json(eleve);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const eleve = await prisma.eleve.update({
    where: { id: params.id },
    data: body,
    include: { classe: true },
  });
  return NextResponse.json(eleve);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.eleve.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
