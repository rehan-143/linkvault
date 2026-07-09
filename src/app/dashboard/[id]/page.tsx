"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, Skeleton, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClicksChart } from "@/components/analytics-chart";
import { useToast } from "@/components/toast";
import { shortUrl, formatDate } from "@/lib/utils";
import type { LinkAnalytics } from "@/types";

interface LinkDetail {
  id: string;
  slug: string;
  destination: string;
  title: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function LinkAnalyticsPage() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [link, setLink] = useState<LinkDetail | null>(null);
  const [analytics, setAnalytics] = useState<LinkAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [linkRes, analyticsRes] = await Promise.all([
        fetch(`/api/links/${params.id}`),
        fetch(`/api/links/${params.id}/analytics`),
      ]);
      if (!linkRes.ok || !analyticsRes.ok) throw new Error("Failed");
      const linkData = await linkRes.json();
      const analyticsData = await analyticsRes.json();
      setLink(linkData.link);
      setAnalytics(analyticsData);
    } catch {
      setError("Couldn't load this link's analytics.");
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(shortUrl(link.slug));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (error) {
    return (
      <div className="rounded-md border border-danger/20 bg-danger-light p-4 text-sm text-danger">
        {error}{" "}
        <button className="font-medium underline" onClick={load}>
          Retry
        </button>
      </div>
    );
  }

  if (!link || !analytics) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard" className="text-sm font-medium text-ink-muted hover:text-ink">
          ← Back to links
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-ink">/r/{link.slug}</h1>
          <Badge variant={link.isActive ? "success" : "neutral"}>
            {link.isActive ? "Active" : "Paused"}
          </Badge>
        </div>
        {link.title && <p className="mt-1 text-ink-muted">{link.title}</p>}
        <p className="mt-1 truncate text-sm text-ink-faint" title={link.destination}>
          → {link.destination}
        </p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="secondary" onClick={copy}>
            {copied ? "Copied!" : "Copy short link"}
          </Button>
          <Link href={`/dashboard/${link.id}/edit`}>
            <Button size="sm" variant="secondary">
              Edit
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-ink-muted">Total clicks</p>
            <p className="mt-1 text-3xl font-semibold text-ink">{analytics.totalClicks}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-ink-muted">Created</p>
            <p className="mt-1 text-3xl font-semibold text-ink">{formatDate(link.createdAt)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-ink-muted">Top referrer</p>
            <p className="mt-1 truncate text-3xl font-semibold text-ink">
              {analytics.referrers[0]?.referrer ?? "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">Clicks, last 14 days</h2>
        </CardHeader>
        <CardContent>
          {analytics.totalClicks === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              No clicks yet — share your link to start seeing data here.
            </p>
          ) : (
            <ClicksChart series={analytics.series} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">Top referrers</h2>
        </CardHeader>
        <CardContent>
          {analytics.referrers.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-muted">No referrer data yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {analytics.referrers.map((r) => (
                <li key={r.referrer} className="flex items-center justify-between text-sm">
                  <span className="text-ink-muted">{r.referrer}</span>
                  <span className="font-mono text-ink">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
