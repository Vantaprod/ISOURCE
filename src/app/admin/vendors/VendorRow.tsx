"use client";

import Link from "next/link";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useState, useTransition } from "react";
import { updateVendorStatus } from "./actions";
import type { VendorStatus } from "@prisma/client";
import { ExternalLink } from "lucide-react";

const STATUSES: VendorStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
];

export function VendorRow({
  vendor,
}: {
  vendor: {
    id: string;
    slug: string;
    name: string;
    email: string;
    productCount: number;
    location: string;
    status: VendorStatus;
  };
}) {
  const [isPending, startTransition] = useTransition();
  const [currentStatus, setCurrentStatus] = useState(vendor.status);

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as VendorStatus;
    setCurrentStatus(newStatus);
    startTransition(async () => {
      await updateVendorStatus(vendor.id, newStatus);
    });
  }

  return (
    <tr
      className={`hover:bg-surface/30 transition-colors ${
        isPending ? "opacity-50" : ""
      }`}
    >
      <td className="px-5 py-4 font-semibold text-charcoal">
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/vendors/${vendor.id}`}
            className="hover:text-primary transition-colors"
          >
            {vendor.name}
          </Link>
          <Link
            href={`/store/${vendor.slug}`}
            target="_blank"
            title="View public store"
            className="text-muted hover:text-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </td>
      <td className="px-5 py-4 text-muted">{vendor.email}</td>
      <td className="px-5 py-4 font-medium">{vendor.productCount}</td>
      <td className="px-5 py-4 text-muted">{vendor.location}</td>
      <td className="px-5 py-4">
        <CustomSelect
          options={STATUSES.map((s) => ({
            label: s.replace("_", " "),
            value: s,
          }))}
          value={currentStatus}
          onChange={handleChange}
          disabled={isPending}
          className={`h-8 rounded border border-border px-2 text-xs font-bold ${
            currentStatus === "APPROVED"
              ? "bg-success/10 text-success"
              : currentStatus === "SUSPENDED" ||
                  currentStatus === "REJECTED"
                ? "bg-danger/10 text-danger"
                : "bg-warning/10 text-warning"
          }`}
        />
      </td>
    </tr>
  );
}