"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useLinkFilters } from "@/store/useLinkFilters";
import type { LinkWithCount, Pagination } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton, Badge } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { useToast } from "@/components/toast";
import { formatDate, shortUrl } from "@/lib/utils";

export default function DashboardPage() {
  const { query, sort, page, setQuery, setSort, setPage } = useLinkFilters();
  const [links, setLinks] = useState<LinkWithCount[] | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchLinks = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams({ sort, page: String(page), pageSize: "25" });
      if (query) params.set("q", query);
      const res = await fetch(`/api/links?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load links");
      const data = await res.json();
      setLinks(data.links);
      setPagination(data.pagination);
    } catch {
      setError("Couldn't load your links. Check your connection and retry.");
    }
  }, [query, sort, page]);

  // Debounce search input by 300ms per the spec; sort/page changes fetch immediately.
  useEffect(() => {
    const handle = setTimeout(fetchLinks, query ? 300 : 0);
    return () => clearTimeout(handle);
  }, [fetchLinks, query]);

  async function copyLink(slug: string, id: string) {
    await navigator.clipboard.writeText(shortUrl(slug));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function toggleActive(link: LinkWithCount) {
    const prev = links;
    setLinks((cur) =>
      cur ? cur.map((l) => (l.id === link.id ? { ...l, isActive: !l.isActive } : l)) : cur
    );
    const res = await fetch(`/api/links/${link.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !link.isActive }),
    });
    if (!res.ok) {
      setLinks(prev);
      toast("Couldn't update that link.", "error");
    } else {
      toast(link.isActive ? "Link deactivated." : "Link activated.", "success");
    }
  }

  async function deleteLink(id: string) {
    const prev = links;
    setLinks((cur) => (cur ? cur.filter((l) => l.id !== id) : cur));
    setConfirmDeleteId(null);
    const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setLinks(prev);
      toast("Couldn't delete that link.", "error");
    } else {
      toast("Link deleted.", "success");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Your links</h1>
          <p className="text-sm text-ink-muted">
            {pagination ? `${pagination.total} total` : "Loading…"}
          </p>
        </div>
        <Link href="/dashboard/new">
          <Button>+ New link</Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-72">
          <Input
            placeholder="Search by slug, URL, or title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search links"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="h-10 rounded-sm border border-border bg-white px-3 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-48"
          aria-label="Sort links"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="most-clicked">Most clicked</option>
        </select>
      </div>

      {error && (
        <div className="rounded-md border border-danger/20 bg-danger-light p-4 text-sm text-danger">
          {error}{" "}
          <button className="font-medium underline" onClick={fetchLinks}>
            Retry
          </button>
        </div>
      )}

      {!error && links === null && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      )}

      {!error && links !== null && links.length === 0 && query === "" && (
        <EmptyState
          icon={<span className="text-3xl">🔗</span>}
          title="No links yet"
          description="Create your first short link to start tracking clicks."
          action={
            <Link href="/dashboard/new">
              <Button size="sm">Create your first link</Button>
            </Link>
          }
        />
      )}

      {!error && links !== null && links.length === 0 && query !== "" && (
        <EmptyState
          title="No matches"
          description={`Nothing matches "${query}".`}
          action={
            <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      )}

      {!error && links !== null && links.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-border bg-surface-raised">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-subtle text-xs uppercase tracking-wide text-ink-faint">
              <tr>
                <th className="px-4 py-3 font-medium">Link</th>
                <th className="px-4 py-3 font-medium">Destination</th>
                <th className="px-4 py-3 font-medium">Clicks</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {links.map((link) => (
                <tr key={link.id} className="transition hover:bg-surface-subtle">
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/${link.id}`}
                      className="font-medium text-ink hover:text-accent hover:underline"
                    >
                      /r/{link.slug}
                    </Link>
                    {link.title && <p className="text-xs text-ink-faint">{link.title}</p>}
                  </td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-ink-muted" title={link.destination}>
                    {link.destination}
                  </td>
                  <td className="px-4 py-3 font-mono text-ink">{link._count.clicks}</td>
                  <td className="px-4 py-3 text-ink-muted">{formatDate(link.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={link.isActive ? "success" : "neutral"}>
                      {link.isActive ? "Active" : "Paused"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => copyLink(link.slug, link.id)}>
                        {copiedId === link.id ? "Copied!" : "Copy"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => toggleActive(link)}>
                        {link.isActive ? "Pause" : "Activate"}
                      </Button>
                      {confirmDeleteId === link.id ? (
                        <>
                          <Button size="sm" variant="danger" onClick={() => deleteLink(link.id)}>
                            Confirm
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setConfirmDeleteId(null)}>
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger hover:bg-danger-light"
                          onClick={() => setConfirmDeleteId(link.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-ink-muted">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={pagination.page <= 1}
              onClick={() => setPage(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
