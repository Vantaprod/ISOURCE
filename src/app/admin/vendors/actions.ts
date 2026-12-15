"use server";

import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import SellerAlertEmail from "@/emails/SellerAlertEmail";
import type { VendorStatus } from "@prisma/client";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isourcemarket.com";

export async function updateVendorStatus(vendorId: string, status: VendorStatus) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    include: { user: true },
  });
  if (!vendor) throw new Error("Vendor not found");

  await prisma.vendor.update({ where: { id: vendorId }, data: { status } });

  if (status === "SUSPENDED" || status === "REJECTED") {
    await prisma.user.update({
      where: { id: vendor.userId },
      data: { role: "CUSTOMER" },
    });
  } else if (status === "APPROVED" && vendor.user.role !== "ADMIN") {
    await prisma.user.update({
      where: { id: vendor.userId },
      data: { role: "VENDOR" },
    });
  }

  const sellerName = vendor.user.name || vendor.name || "Seller";
  const storeName = vendor.name || "your store";

  let subject = `Store status updated: ${storeName}`;
  let message = `Your store "${storeName}" status has been updated to ${status}.`;
  let actionUrl = `${APP_URL}/vendor`;
  let actionLabel = "Open Seller Dashboard";

  if (status === "APPROVED") {
    subject = `Your Isource store "${storeName}" is approved!`;
    message = `Good news! Your store "${storeName}" has been approved and is now live on Isource. You can start listing products and receiving orders.`;
  } else if (status === "REJECTED") {
    subject = `Action required: "${storeName}" application was rejected`;
    message = `Your store "${storeName}" was not approved at this time. Please review your store details and contact support if you need help.`;
  } else if (status === "SUSPENDED") {
    subject = `Important: "${storeName}" has been suspended`;
    message = `Your store "${storeName}" has been suspended. Please contact Isource support to resolve this.`;
  } else if (
    status === "UNDER_REVIEW" ||
    status === "SUBMITTED" ||
    status === "PENDING" ||
    status === "REQUIRES_INFORMATION"
  ) {
    subject = `Your store "${storeName}" is under review`;
    message = `Your store "${storeName}" is currently ${status
      .replace("_", " ")
      .toLowerCase()}. We will notify you once the review is complete.`;
  }

  await notify({
    userId: vendor.userId,
    title: subject,
    message,
    type: "SYSTEM",
    linkUrl: "/vendor",
  });

  if (vendor.user.email) {
    try {
      await sendEmail({
        to: vendor.user.email,
        subject,
        react: React.createElement(SellerAlertEmail, {
          sellerName,
          storeName,
          subject,
          message,
          actionUrl,
          actionLabel,
          badge: "Seller",
        }),
      });
    } catch (err) {
      console.error("[updateVendorStatus] email failed:", err);
    }
  }

  await logAudit({
    action: "ADMIN_VENDOR_STATUS_UPDATED",
    entityType: "Vendor",
    entityId: vendorId,
    vendorId,
    metadata: { adminId: session.userId, status },
  });

  revalidatePath("/admin/vendors");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
  revalidatePath("/vendor");
  revalidatePath("/vendor/notifications");
}