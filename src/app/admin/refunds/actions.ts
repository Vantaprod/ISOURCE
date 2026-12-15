"use server";

import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import SellerAlertEmail from "@/emails/SellerAlertEmail";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isourcemarket.com";

export async function reviewRefund(
  refundId: string,
  decision: "APPROVED" | "REJECTED",
  notes: string
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const existing = await prisma.refund.findUnique({
    where: { id: refundId },
    include: { order: { include: { user: true } } } as any,
  });
  if (!existing) throw new Error("Refund not found");

  const refund = await prisma.refund.update({
    where: { id: refundId },
    data: {
      status: decision,
      reviewedBy: session.userId,
      adminNotes: notes,
      processedAt: new Date(),
    },
    include: { order: { include: { user: true } } } as any,
  });

  try {
    const order = (refund as any).order ?? (existing as any).order;
    const customer = order?.user;
    const customerEmail = customer?.email ?? order?.guestEmail;
    const customerId = customer?.id ?? order?.userId;
    const customerName = customer?.name || "Customer";
    const orderRef = order?.orderNumber || order?.id || refundId;

    const isApproved = decision === "APPROVED";
    const subject = isApproved
      ? `Refund approved for order ${orderRef}`
      : `Refund update for order ${orderRef}`;
    const message = isApproved
      ? `Hi ${customerName},\n\nGood news! Your refund request for order ${orderRef} has been APPROVED. The funds will be returned via your original payment method within 5-10 business days.${notes ? `\n\nAdmin Notes: ${notes}` : ""}`
      : `Hi ${customerName},\n\nYour refund request for order ${orderRef} was not approved.${notes ? `\n\nReason: ${notes}` : ""}\n\nPlease contact support if you have questions.`;

    if (customerId) {
      await notify({
        userId: customerId,
        title: subject,
        message,
        type: "REFUND",
        linkUrl: `/account/refunds`,
      });
    }

    if (customerEmail) {
      await sendEmail({
        to: customerEmail,
        subject,
        react: React.createElement(SellerAlertEmail, {
          sellerName: customerName,
          subject,
          message,
          actionUrl: `${APP_URL}/account/refunds`,
          actionLabel: "View Refunds",
          badge: "",
        }),
      });
    }
  } catch (err) {
    console.error("[reviewRefund] notification failed:", err);
  }

  revalidatePath("/admin/refunds");
  revalidatePath("/account/refunds");
  revalidatePath("/account/notifications");
  revalidatePath("/account/notifications");
}
