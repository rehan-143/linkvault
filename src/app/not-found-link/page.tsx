import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Link not found" };

export default function InvalidLinkPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <span className="text-5xl">🔗</span>
      <h1 className="text-2xl font-semibold text-ink">This link doesn&apos;t exist</h1>
      <p className="max-w-sm text-sm text-ink-muted">
        It may have been deleted, deactivated, or the slug was typed incorrectly.
      </p>
      <Link href="/">
        <Button className="mt-2">Go to LinkVault</Button>
      </Link>
    </main>
  );
}
