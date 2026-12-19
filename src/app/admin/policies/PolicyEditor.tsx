"use client";

import { useState, useTransition } from "react";
import { savePolicy } from "./actions";
import { Loader2, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { POLICY_ROUTES, type Policy } from "@/lib/policies-shared";

const PLACEHOLDER = `## 1. Section Title
Write your paragraph here. Separate paragraphs with a blank line.

## 2. Another Section
Use ## for section headings, ### for sub-headings.

- Use "- " for bullet lists
- Each bullet on its own line`;

export default function PolicyEditor({ policy }: { policy: Policy }) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(policy.title);
  const [content, setContent] = useState(policy.content);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function handleSave() {
    setFeedback(null);
    const formData = new FormData();
    formData.set("slug", policy.slug);
    formData.set("title", title);
    formData.set("content", content);

    startTransition(async () => {
      const res = await savePolicy(formData);
      if (res?.error) setFeedback({ type: "error", message: res.error });
      else setFeedback({ type: "success", message: res?.message || "Saved successfully." });
    });
  }

  const updated = new Date(policy.updatedAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="rounded-xl border border-border bg-white p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-bold text-charcoal">{title || policy.title}</h2>
          <p className="text-xs text-muted mt-0.5">
            Route:{" "}
            <a href={POLICY_ROUTES[policy.slug]} target="_blank" rel="noreferrer" className="text-primary hover:underline">
              {POLICY_ROUTES[policy.slug]}
            </a>
            {" "}Last updated: {updated}
          </p>
        </div>
        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">{policy.slug}</span>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-muted mb-1">Page Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 border border-border rounded-lg px-3 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-muted mb-1">Content</label>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder={PLACEHOLDER} rows={14} className="w-full border border-border rounded-lg px-3 py-2 text-sm text-charcoal font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <p className="text-xs text-muted mt-1">
          Formatting: ## for section headings, ### for sub-headings, blank line between paragraphs, - for bullets.
        </p>
      </div>

      {feedback && (
        <div className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium ${feedback.type === "success" ? "bg-success/10 text-success border border-success/20" : "bg-danger/10 text-danger border border-danger/20"}`}>
          {feedback.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {feedback.message}
        </div>
      )}

      <div className="flex justify-end">
        <button type="button" onClick={handleSave} disabled={isPending} className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isPending ? "Saving..." : "Save Policy"}
        </button>
      </div>
    </div>
  );
}