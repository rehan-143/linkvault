import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const link = await db.link.findFirst({
    where: { slug: params.slug, deletedAt: null, isActive: true },
  });

  if (!link) {
    return NextResponse.redirect(new URL("/not-found-link", req.url));
  }

  // Fire-and-forget click log — don't make the visitor wait on analytics writes.
  db.click
    .create({
      data: {
        linkId: link.id,
        referrer: req.headers.get("referer") ?? "direct",
        userAgent: req.headers.get("user-agent") ?? undefined,
      },
    })
    .catch((err: unknown) => console.error("Failed to log click", err));

  return NextResponse.redirect(link.destination, { status: 302 });
}
