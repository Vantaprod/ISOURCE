import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPolicy } from "@/lib/policies";
import type { PolicySlug } from "@/lib/policies-shared";
import { MarkdownLite } from "./MarkdownLite";

export const dynamic = "force-dynamic";

export default async function PolicyPage({ slug }: { slug: PolicySlug }) {
  const policy = await getPolicy(slug);
  const updated = new Date(policy.updatedAt).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <h1 className="text-3xl font-extrabold text-charcoal mb-2">{policy.title}</h1>
      <p className="text-xs text-muted mb-8">Last updated: {updated}</p>

      <article className="prose prose-sm md:prose-base text-charcoal space-y-4">
        <MarkdownLite content={policy.content} />
      </article>

      <div className="mt-12 pt-6 border-t border-border">
        <Link href="/" className="text-primary font-bold hover:underline">
          Back to Isource
        </Link>
      </div>
    </div>
  );
}