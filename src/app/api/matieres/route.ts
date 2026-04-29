import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const matieres = await prisma.matiere.findMany({ orderBy: { heuresParSemaine: "desc" } });
  return NextResponse.json(matieres);
}
