import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const profs = await prisma.prof.findMany({
    include: {
      user: { select: { id: true, nom: true, prenom: true, email: true, createdAt: true } },
      classes: { include: { _count: { select: { eleves: true } } } },
      _count: { select: { notes: true, cours: true } },
    },
    orderBy: { user: { nom: "asc" } },
  });
  return NextResponse.json(profs);
}
