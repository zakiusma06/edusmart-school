import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const item = await prisma.inventaire.update({ where: { id: params.id }, data: body });
  // Auto-update statut
  await prisma.inventaire.update({
    where: { id: params.id },
    data: { statut: item.quantite <= 0 ? "bas" : item.quantite < item.quantiteMin ? "bas" : "normal" },
  });
  return NextResponse.json(item);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.inventaire.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
