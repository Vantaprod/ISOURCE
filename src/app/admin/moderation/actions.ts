"use server";

import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import ProductModerationEmail from "@/emails/ProductModeration";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isource.ng";

async function verifyAdmin() {
  const session = await getSession();
  if (!session?.userId) throw new Error("Unauthorized");
  if (session.role !== "ADMIN") throw new Error("Forbidden: Admins only");
  return session.userId;
}

export async function approveProduct(productId: string, vendorId: string) {
  try {
    const adminId = await verifyAdmin();

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { vendor: { include: { user: true } } },
    });

    if (!product) return { error: "Product not found" };

    await prisma.product.update({
      where: { id: productId },
      data: { approvalStatus: "APPROVED" },
    });

    const sellerUserId = product.vendor.userId;
    const sellerEmail = product.vendor.user.email;
    const sellerName =
      product.vendor.user.name || product.vendor.name || "Seller";
    const publicPath = `/product/${product.slug}`;

    // 1. In-app notification
    await notify({
      userId: sellerUserId,
      title: "Product Approved",
      message: `Your product "${product.name}" (SKU: ${product.sku}) has been approved and is now live on Isource.`,
      type: "SYSTEM",
      linkUrl: publicPath,
    });

    // 2. Email to seller
    if (sellerEmail) {
      try {
        await sendEmail({
          to: sellerEmail,
          subject: `"${product.name}" is live on Isource`,
          react: React.createElement(ProductModerationEmail, {
            sellerName,
            productName: product.name,
            sku: product.sku,
            status: "APPROVED",
            issues: [],
            actionUrl: `${APP_URL}${publicPath}`,
            actionLabel: "View Product",
          }),
        });
      } catch (err) {
        console.error("[approveProduct] email failed:", err);
      }
    }

    await logAudit({
      action: "ADMIN_PRODUCT_APPROVED",
      entityType: "Product",
      entityId: productId,
      vendorId: vendorId,
      metadata: { adminId },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/moderation");
    revalidatePath("/vendor/products");
    revalidatePath("/vendor/notifications");
    revalidatePath("/categories");

    return { success: true, message: "Product approved and is now Live!" };
  } catch (error: any) {
    console.error("[approveProduct] error:", error);
    return { error: error.message || "Failed to approve product" };
  }
}

export async function rejectProduct(
  productId: string,
  vendorId: string,
  reason?: string
) {
  try {
    const adminId = await verifyAdmin();

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { vendor: { include: { user: true } } },
    });

    if (!product) return { error: "Product not found" };

    await prisma.product.update({
      where: { id: productId },
      data: { approvalStatus: "REJECTED" },
    });

    const sellerUserId = product.vendor.userId;
    const sellerEmail = product.vendor.user.email;
    const sellerName =
      product.vendor.user.name || product.vendor.name || "Seller";
    const editPath = `/vendor/products/${product.id}/edit`;
    const rejectReason =
      reason || "Product did not meet Isource marketplace guidelines.";

    // 1. In-app notification
    await notify({
      userId: sellerUserId,
      title: "Product Rejected",
      message: `Your product "${product.name}" (SKU: ${product.sku}) was rejected. Reason: ${rejectReason}`,
      type: "MODERATION",
      linkUrl: editPath,
    });

    // 2. Email to seller
    if (sellerEmail) {
      try {
        await sendEmail({
          to: sellerEmail,
          subject: `Action required: "${product.name}" was rejected`,
          react: React.createElement(ProductModerationEmail, {
            sellerName,
            productName: product.name,
            sku: product.sku,
            status: "PENDING",
            issues: [rejectReason],
            actionUrl: `${APP_URL}${editPath}`,
            actionLabel: "Fix Product",
          }),
        });
      } catch (err) {
        console.error("[rejectProduct] email failed:", err);
      }
    }

    await logAudit({
      action: "ADMIN_PRODUCT_REJECTED",
      entityType: "Product",
      entityId: productId,
      vendorId: vendorId,
      metadata: { adminId },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/moderation");
    revalidatePath("/vendor/products");
    revalidatePath("/vendor/notifications");

    return { success: true, message: "Product rejected." };
  } catch (error: any) {
    console.error("[rejectProduct] error:", error);
    return { error: error.message || "Failed to reject product" };
  }
}