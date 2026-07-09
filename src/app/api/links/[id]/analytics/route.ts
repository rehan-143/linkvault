import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const link = await db.link.findFirst({
    where: { id: params.id, ownerId: session.user.id, deletedAt: null },
  });
  if (!link) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const since = new Date();
  since.setDate(since.getDate() - 13); // last 14 days, inclusive

  const clicks = await db.click.findMany({
    where: { linkId: link.id, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });

  const totalClicks = await db.click.count({ where: { linkId: link.id } });

  // Bucket into a fixed 14-day series so the chart never has gaps.
  const dayBuckets = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dayBuckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const click of clicks) {
    const key = click.createdAt.toISOString().slice(0, 10);
    if (dayBuckets.has(key)) dayBuckets.set(key, (dayBuckets.get(key) ?? 0) + 1);
  }
  const series = Array.from(dayBuckets.entries()).map(([date, count]) => ({ date, count }));

  const referrerCounts = new Map<string, number>();
  for (const click of clicks) {
    const ref = click.referrer || "direct";
    referrerCounts.set(ref, (referrerCounts.get(ref) ?? 0) + 1);
  }
  const referrers = Array.from(referrerCounts.entries())
    .map(([referrer, count]) => ({ referrer, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return NextResponse.json({ totalClicks, series, referrers });
}
