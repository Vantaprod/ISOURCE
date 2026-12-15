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

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");
  return session;
}

async function notifyBrandOwner(
  brandId: string,
  status: "APPROVED" | "REJECTED"
) {
  const brand = await prisma.brand.findUnique({
    where: { id: brandId },
    include: { vendor: { include: { user: true } } } as any,
  });
  if (!brand) return;

  const ownerUser =
    (brand as any).vendor?.user ?? (brand as any).user ?? null;
  const userId =
    (brand as any).vendor?.userId ?? (brand as any).userId ?? null;

  if (!ownerUser || !userId) return;

  const ownerName = ownerUser.name || "Brand Owner";
  const brandName = brand.name || "Your brand";

  const isApproved = status === "APPROVED";
  const subject = isApproved
    ? `Your brand "${brandName}" is approved!`
    : `Action required: "${brandName}" was rejected`;
  const message = isApproved
    ? `Congratulations! Your brand "${brandName}" has been approved on Isource. You can now attach products to this brand.`
    : `Your brand "${brandName}" was rejected. Please check your brand details and Letter of Authorization (LOA), then re-submit or contact support.`;
  const actionUrl = `${APP_URL}/vendor/brands`;
  const actionLabel = isApproved ? "View Brands" : "Review Brand";

  await notify({
    userId,
    title: subject,
    message,
    type: "MODERATION",
    linkUrl: "/vendor/brands",
  });

  if (ownerUser.email) {
    try {
      await sendEmail({
        to: ownerUser.email,
        subject,
        react: React.createElement(SellerAlertEmail, {
          sellerName: ownerName,
          storeName: (brand as any).vendor?.name,
          subject,
          message,
          actionUrl,
          actionLabel,
          badge: "Seller",
        }),
      });
    } catch (err) {
      console.error("[notifyBrandOwner] email failed:", err);
    }
  }
}

export async function approveBrand(id: string) {
  try {
    await requireAdmin();

    await prisma.brand.update({
      where: { id },
      data: { status: "APPROVED" },
    });

    await notifyBrandOwner(id, "APPROVED");

    revalidatePath("/admin/brands");
    revalidatePath("/vendor/brands");
    revalidatePath("/vendor/products/new");
    revalidatePath("/vendor/notifications");
    return { success: true };
  } catch (error) {
    console.error("[approveBrand] error:", error);
    return { error: "Failed to approve brand" };
  }
}

export async function rejectBrand(id: string) {
  try {
    await requireAdmin();

    await prisma.brand.update({
      where: { id },
      data: { status: "REJECTED" },
    });

    await notifyBrandOwner(id, "REJECTED");

    revalidatePath("/admin/brands");
    revalidatePath("/vendor/brands");
    revalidatePath("/vendor/notifications");
    return { success: true };
  } catch (error) {
    console.error("[rejectBrand] error:", error);
    return { error: "Failed to reject brand" };
  }
}

export async function updateBrandDetails(
  id: string,
  data: { name: string; description?: string; website?: string }
) {
  try {
    await requireAdmin();

    await prisma.brand.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      },
    });
    revalidatePath("/admin/brands");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update brand details" };
  }
}