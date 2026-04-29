import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const classeId = req.nextUrl.searchParams.get("classeId");
  const profId = req.nextUrl.searchParams.get("profId");
  const jour = req.nextUrl.searchParams.get("jour");

  const cours = await prisma.cours.findMany({
    where: {
      ...(classeId ? { classeId } : {}),
      ...(profId ? { profId } : {}),
      ...(jour ? { jour } : {}),
    },
    include: {
      classe: true,
      prof: { include: { user: { select: { nom: true, prenom: true } } } },
    },
    orderBy: [{ jour: "asc" }, { heureDebut: "asc" }],
  });
  return NextResponse.json(cours);
}
