import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const eleveId = req.nextUrl.searchParams.get("eleveId");
  const statut = req.nextUrl.searchParams.get("statut");

  const paiements = await prisma.paiement.findMany({
    where: {
      ...(eleveId ? { eleveId } : {}),
      ...(statut ? { statut } : {}),
    },
    include: {
      eleve: { include: { classe: true } },
    },
    orderBy: { mois: "desc" },
  });
  return NextResponse.json(paiements);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, statut } = body;
  const today = new Date().toISOString().split("T")[0];
  const paiement = await prisma.paiement.update({
    where: { id },
    data: { statut, datePaiement: statut === "payé" ? today : null },
  });
  return NextResponse.json(paiement);
}
