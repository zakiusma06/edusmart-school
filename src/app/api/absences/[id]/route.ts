import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const absence = await prisma.absence.update({
    where: { id: params.id },
    data: { justifiee: body.justifiee, justification: body.justification },
  });
  return NextResponse.json(absence);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.absence.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
