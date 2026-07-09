import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateLinkSchema } from "@/lib/validators";

async function getOwnedLink(id: string, userId: string) {
  const link = await db.link.findFirst({ where: { id, ownerId: userId, deletedAt: null } });
  return link;
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const link = await getOwnedLink(params.id, session.user.id);
  if (!link) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ link });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await getOwnedLink(params.id, session.user.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = updateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { destination, title, isActive } = parsed.data;

  const link = await db.link.update({
    where: { id: existing.id },
    data: {
      ...(destination !== undefined ? { destination } : {}),
      ...(title !== undefined ? { title: title || null } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
  });

  // Return the mutated record so the client can reconcile state without a
  // second round-trip.
  return NextResponse.json({ link });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await getOwnedLink(params.id, session.user.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Soft delete — recoverable, and click history stays intact for audit purposes.
  await db.link.update({ where: { id: existing.id }, data: { deletedAt: new Date() } });

  return NextResponse.json({ ok: true });
}
