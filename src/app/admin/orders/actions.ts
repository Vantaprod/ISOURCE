"use server";

import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import SellerAlertEmail from "@/emails/SellerAlertEmail";
import type { OrderStatus } from "@prisma/client";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isourcemarket.com";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { user: true } as any,
  });

  const customer = (order as any).user;
  const customerEmail = customer?.email ?? (order as any).guestEmail ?? null;
  const customerId = customer?.id ?? (order as any).userId ?? null;
  const customerName =
    customer?.name ||
    `${(order as any).shippingFirstName || ""} ${
      (order as any).shippingLastName || ""
    }`.trim() ||
    "Customer";

  const orderRef = (order as any).orderNumber || order.id;
  const subject = `Order ${orderRef} status updated: ${status}`;
  const message = `Hi ${customerName},\n\nYour order ${orderRef} is now marked as ${status}.\n\nYou can track your order in your Isource account.`;

  if (customerId) {
    await notify({
      userId: customerId,
      title: subject,
      message,
      type: "ORDER",
      linkUrl: `/account/orders/${order.id}`,
    });
  }

  if (customerEmail) {
    try {
      await sendEmail({
        to: customerEmail,
        subject,
        react: React.createElement(SellerAlertEmail, {
          sellerName: customerName,
          subject,
          message,
          actionUrl: `${APP_URL}/account/orders/${order.id}`,
          actionLabel: "Track Order",
          badge: "",
        }),
      });
    } catch (err) {
      console.error("[updateOrderStatus] email failed:", err);
    }
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath("/vendor/orders");
  revalidatePath("/vendor/notifications");
}