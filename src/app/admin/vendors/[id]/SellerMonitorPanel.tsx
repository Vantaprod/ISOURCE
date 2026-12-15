"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Send, CheckCircle2, Loader2 } from "lucide-react";
import { sendSellerAlert } from "@/app/actions/admin-seller-monitor";
import type { SellerIssue } from "@/lib/seller-monitor";

export function SellerMonitorPanel({
  vendorId,
  issues,
}: {
  vendorId: string;
  issues: SellerIssue[];
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>(
    Object.fromEntries(issues.map((i) => [i.key, i.draftMessage]))
  );
  const [subjects, setSubjects] = useState<Record<string, string>>(
    Object.fromEntries(issues.map((i) => [i.key, i.draftSubject]))
  );
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (issues.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white p-6">
        <div className="flex items-center gap-2 text-success font-semibold">
          <CheckCircle2 className="h-5 w-5" />
          No monitoring issues detected. Seller page looks healthy.
        </div>
      </div>
    );
  }

  const handleSend = (issue: SellerIssue) => {
    setPendingKey(issue.key);
    setErrors((prev) => ({ ...prev, [issue.key]: "" }));

    startTransition(async () => {
      const res = await sendSellerAlert({
        vendorId,
        issueKey: issue.key,
        subject: subjects[issue.key],
        message: drafts[issue.key],
      });

      setPendingKey(null);

      if (res?.error) {
        setErrors((prev) => ({ ...prev, [issue.key]: res.error }));
      } else {
        setSent((prev) => ({ ...prev, [issue.key]: true }));
      }
    });
  };

  const severityStyle: Record<string, string> = {
    high: "bg-danger/10 text-danger border-danger/20",
    medium: "bg-warning/10 text-warning border-warning/20",
    low: "bg-primary/10 text-primary border-primary/20",
  };

  return (
    <div className="space-y-4">
      {issues.map((issue) => {
        const isSent = sent[issue.key];
        const isSending = isPending && pendingKey === issue.key;

        return (
          <div
            key={issue.key}
            className="rounded-xl border border-border bg-white p-5"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
                <div>
                  <p className="font-bold text-charcoal text-sm">
                    {issue.title}
                  </p>
                  <span
                    className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded border mt-1 ${severityStyle[issue.severity]}`}
                  >
                    {issue.severity} priority
                  </span>
                </div>
              </div>
              {isSent && (
                <span className="flex items-center gap-1 text-success text-xs font-bold bg-success/10 px-2 py-1 rounded">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Sent
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <label className="block text-xs font-bold text-muted uppercase mb-1">
                  Email Subject
                </label>
                <input
                  value={subjects[issue.key]}
                  onChange={(e) =>
                    setSubjects((prev) => ({
                      ...prev,
                      [issue.key]: e.target.value,
                    }))
                  }
                  disabled={isSent || isSending}
                  className="w-full h-9 border border-border rounded-lg px-3 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase mb-1">
                  Drafted Message (editable before sending)
                </label>
                <textarea
                  value={drafts[issue.key]}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [issue.key]: e.target.value,
                    }))
                  }
                  disabled={isSent || isSending}
                  rows={5}
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm text-charcoal leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-surface"
                />
              </div>

              {errors[issue.key] && (
                <p className="text-danger text-xs font-medium">
                  {errors[issue.key]}
                </p>
              )}

              <div className="flex justify-end pt-1">
                <button
                  onClick={() => handleSend(issue)}
                  disabled={isSent || isSending}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white bg-primary hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isSent ? "Sent" : "Approve & Send"}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}