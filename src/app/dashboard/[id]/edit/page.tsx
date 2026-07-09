"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, Skeleton } from "@/components/ui/card";
import { useToast } from "@/components/toast";
import { updateLinkSchema } from "@/lib/validators";

export default function EditLinkPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<{ destination: string; title: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/links/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) =>
        setForm({ destination: data.link.destination, title: data.link.title ?? "" })
      )
      .catch(() => setLoadError("Couldn't load this link."));
  }, [params.id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError(null);

    const parsed = updateLinkSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }

    setLoading(true);
    const res = await fetch(`/api/links/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }

    toast("Link updated.", "success");
    router.push(`/dashboard/${params.id}`);
  }

  if (loadError) {
    return (
      <div className="rounded-md border border-danger/20 bg-danger-light p-4 text-sm text-danger">
        {loadError}
      </div>
    );
  }

  if (!form) {
    return <Skeleton className="h-64 w-full max-w-lg" />;
  }

  return (
    <div className="mx-auto max-w-lg">
      <Link
        href={`/dashboard/${params.id}`}
        className="text-sm font-medium text-ink-muted hover:text-ink"
      >
        ← Back to link
      </Link>
      <Card className="mt-4">
        <CardHeader>
          <h1 className="text-xl font-semibold text-ink">Edit link</h1>
          <p className="text-sm text-ink-muted">The slug can&apos;t be changed after creation.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <Input
              label="Destination URL"
              required
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
            />
            <Input
              label="Title (optional)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <Button type="submit" loading={loading}>
                Save changes
              </Button>
              <Link href={`/dashboard/${params.id}`}>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
