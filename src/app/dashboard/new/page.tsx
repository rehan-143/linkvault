"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/components/toast";
import { createLinkSchema } from "@/lib/validators";

export default function NewLinkPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ destination: "", slug: "", title: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = createLinkSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      toast(data.error ?? "Couldn't create link.", "error");
      return;
    }

    toast("Link created.", "success");
    router.push(`/dashboard/${data.link.id}`);
  }

  return (
    <div className="mx-auto max-w-lg">
      <Link href="/dashboard" className="text-sm font-medium text-ink-muted hover:text-ink">
        ← Back to links
      </Link>
      <Card className="mt-4">
        <CardHeader>
          <h1 className="text-xl font-semibold text-ink">New short link</h1>
          <p className="text-sm text-ink-muted">
            Leave the slug blank to auto-generate one.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <Input
              label="Destination URL"
              name="destination"
              placeholder="https://example.com/your-long-page"
              required
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
            />
            <Input
              label="Custom slug (optional)"
              name="slug"
              placeholder="my-campaign"
              hint="Lowercase letters, numbers, and hyphens only."
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
            <Input
              label="Title (optional)"
              name="title"
              placeholder="Spring launch tweet"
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
                Create link
              </Button>
              <Link href="/dashboard">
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
