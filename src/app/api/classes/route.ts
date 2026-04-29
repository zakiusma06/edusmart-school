import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const classes = await prisma.classe.findMany({
    include: {
      prof: { include: { user: { select: { nom: true, prenom: true } } } },
      _count: { select: { eleves: true } },
    },
    orderBy: { nom: "asc" },
  });
  return NextResponse.json(classes);
}
