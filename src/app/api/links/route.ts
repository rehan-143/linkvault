import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { createLinkSchema, listLinksQuerySchema } from "@/lib/validators";
import { randomSlug } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const parsed = listLinksQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }
  const { q, sort, page, pageSize } = parsed.data;

  // Row-level authorization: only ever query the signed-in user's own links.
  const where: Prisma.LinkWhereInput = {
    ownerId: session.user.id,
    deletedAt: null,
    ...(q
      ? {
          OR: [
            { slug: { contains: q } },
            { destination: { contains: q } },
            { title: { contains: q } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.LinkOrderByWithRelationInput =
    sort === "oldest" ? { createdAt: "asc" } : { createdAt: "desc" };
  // "most-clicked" is resolved after fetch since it depends on an aggregate;
  // dataset sizes here are small enough that this stays fast without a
  // denormalized counter column. Flagged in docs/architecture.md.

  const [total, links] = await Promise.all([
    db.link.count({ where }),
    db.link.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { _count: { select: { clicks: true } } },
    }),
  ]);

  const sorted =
    sort === "most-clicked"
      ? [...links].sort((a, b) => b._count.clicks - a._count.clicks)
      : links;

  return NextResponse.json({
    links: sorted,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`create-link:${session.user.id}:${ip}`, 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many links created. Slow down." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { destination, title } = parsed.data;
  let slug = parsed.data.slug?.trim();

  if (!slug) {
    // Generate and retry on the rare collision.
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = randomSlug();
      const clash = await db.link.findUnique({ where: { slug: candidate } });
      if (!clash) {
        slug = candidate;
        break;
      }
    }
    if (!slug) {
      return NextResponse.json({ error: "Could not generate a unique slug, try again." }, { status: 500 });
    }
  } else {
    const clash = await db.link.findUnique({ where: { slug } });
    if (clash) {
      return NextResponse.json({ error: "That slug is already taken." }, { status: 409 });
    }
  }

  const link = await db.link.create({
    data: {
      slug,
      destination,
      title: title || null,
      ownerId: session.user.id,
    },
  });

  return NextResponse.json({ link }, { status: 201 });
}
