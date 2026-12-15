"use server";

import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import SellerAlertEmail from "@/emails/SellerAlertEmail";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isource.ng";

async function requireAdmin() {
  const session = await getSession();
  if (!session?.userId) throw new Error("Unauthorized");
  if (session.role !== "ADMIN") throw new Error("Forbidden: Admins only");
  return session.userId;
}

export async function sendSellerAlert(input: {
  vendorId: string;
  issueKey: string;
  subject: string;
  message: string;
}) {
  try {
    const adminId = await requireAdmin();

    const vendor = await prisma.vendor.findUnique({
      where: { id: input.vendorId },
      include: { user: true },
    });

    if (!vendor) return { error: "Vendor not found" };

    const sellerEmail = vendor.user.email;
    const sellerName = vendor.user.name || vendor.name || "Seller";

    // 1. In-app notification to seller
    await notify({
      userId: vendor.userId,
      title: input.subject,
      message: input.message,
      type: "MODERATION",
      linkUrl: "/vendor",
    });

    // 2. Email to seller
    if (sellerEmail) {
      try {
        await sendEmail({
          to: sellerEmail,
          subject: input.subject,
          react: React.createElement(SellerAlertEmail, {
            sellerName,
            storeName: vendor.name,
            subject: input.subject,
            message: input.message,
            actionUrl: `${APP_URL}/vendor`,
          }),
        });
      } catch (err) {
        console.error("[sendSellerAlert] email failed:", err);
      }
    }

    // 3. Audit log
    await logAudit({
      action: "ADMIN_SELLER_ALERT_SENT",
      entityType: "Vendor",
      entityId: vendor.id,
      vendorId: vendor.id,
      metadata: { adminId, issueKey: input.issueKey, subject: input.subject },
    });

    revalidatePath(`/admin/vendors/${vendor.id}`);
    revalidatePath("/admin/vendors");

    return { success: true, message: "Alert sent to seller (email + in-app)." };
  } catch (error: any) {
    console.error("[sendSellerAlert] error:", error);
    return { error: error.message || "Failed to send seller alert" };
  }
}