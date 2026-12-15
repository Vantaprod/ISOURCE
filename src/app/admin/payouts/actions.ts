"use server";

import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import SellerAlertEmail from "@/emails/SellerAlertEmail";
import { formatNairaShort } from "@/lib/format";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isourcemarket.com";

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");
  return session;
}

export async function createPayout(
  vendorId: string,
  amountKobo: number,
  notes: string
) {
  await requireAdmin();
  if (amountKobo <= 0) throw new Error("Amount must be greater than zero");

  const entries = await prisma.vendorLedgerEntry.findMany({
    where: { vendorId },
  });
  const balance = entries.reduce((sum, e) => sum + e.amountKobo, 0);
  if (amountKobo > balance) throw new Error("Payout exceeds vendor balance");

  const reference = `PAY-${Date.now().toString().slice(-8)}`;

  const payout = await prisma.$transaction(async (tx) => {
    const created = await tx.payout.create({
      data: {
        vendorId,
        amountKobo,
        status: "PROCESSING",
        method: "bank_transfer",
        reference,
        notes,
        processedAt: new Date(),
      },
    });

    await tx.vendorLedgerEntry.create({
      data: {
        vendorId,
        type: "PAYOUT",
        amountKobo: -amountKobo,
        description: `Payout ${reference}`,
        payoutId: created.id,
      },
    });

    return created;
  });

  try {
    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
      include: { user: true },
    });

    if (vendor) {
      const sellerName = vendor.user.name || vendor.name || "Seller";
      const subject = `Payout initiated: ${formatNairaShort(
        BigInt(amountKobo)
      )} (${reference})`;
      const message = `A payout of ${formatNairaShort(
        BigInt(amountKobo)
      )} has been initiated to your registered bank account.\n\nReference: ${reference}\nStatus: Processing${notes ? `\nNotes: ${notes}` : ""}`;

      await notify({
        userId: vendor.userId,
        title: subject,
        message,
        type: "PAYMENT",
        linkUrl: "/vendor/finance",
      });

      if (vendor.user.email) {
        await sendEmail({
          to: vendor.user.email,
          subject,
          react: React.createElement(SellerAlertEmail, {
            sellerName,
            storeName: vendor.name,
            subject,
            message,
            actionUrl: `${APP_URL}/vendor/finance`,
            actionLabel: "View Finance",
            badge: "Seller",
          }),
        });
      }
    }
  } catch (err) {
    console.error("[createPayout] notification failed:", err);
  }

  revalidatePath("/admin/payouts");
  return { success: true, reference, payoutId: payout.id };
}

export async function markPayoutPaid(payoutId: string) {
  await requireAdmin();

  const payout = await prisma.payout.update({
    where: { id: payoutId },
    data: { status: "PAID" },
    include: { vendor: { include: { user: true } } } as any,
  });

  try {
    const vendor = (payout as any).vendor;
    if (vendor?.user) {
      const sellerName = vendor.user.name || vendor.name || "Seller";
      const subject = `Payout paid: ${formatNairaShort(
        BigInt(payout.amountKobo)
      )}`;
      const message = `Your payout of ${formatNairaShort(
        BigInt(payout.amountKobo)
      )} has been marked as PAID.\n\nReference: ${payout.reference || payout.id}`;

      await notify({
        userId: vendor.userId,
        title: subject,
        message,
        type: "PAYMENT",
        linkUrl: "/vendor/finance",
      });

      if (vendor.user.email) {
        await sendEmail({
          to: vendor.user.email,
          subject,
          react: React.createElement(SellerAlertEmail, {
            sellerName,
            storeName: vendor.name,
            subject,
            message,
            actionUrl: `${APP_URL}/vendor/finance`,
            actionLabel: "View Finance",
            badge: "Seller",
          }),
        });
      }
    }
  } catch (err) {
    console.error("[markPayoutPaid] notification failed:", err);
  }

  revalidatePath("/admin/payouts");
  revalidatePath("/vendor/finance");
  revalidatePath("/vendor/notifications");
}