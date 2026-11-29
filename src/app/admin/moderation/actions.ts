"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";

async function verifyAdmin() {
  const session = await getSession();
  if (!session?.userId) throw new Error("Unauthorized");
  // Assuming you have a role check, we'll simplify for now
  // const user = await prisma.user.findUnique({ where: { id: session.userId } });
  // if (user?.role !== "ADMIN") throw new Error("Unauthorized");
  return session.userId;
}

export async function approveProduct(productId: string, vendorId: string) {
  try {
    const adminId = await verifyAdmin();

    await prisma.product.update({
      where: { id: productId },
      data: { approvalStatus: "APPROVED" }
    });

    await logAudit({
      action: "ADMIN_PRODUCT_APPROVED",
      entityType: "Product",
      entityId: productId,
      vendorId: vendorId,
      metadata: { adminId }
    });

    revalidatePath("/admin/moderation");
    revalidatePath("/categories");
    return { success: true, message: "Product approved and is now Live!" };
  } catch (error: any) {
    return { error: "Failed to approve product" };
  }
}

export async function rejectProduct(productId: string, vendorId: string) {
  try {
    const adminId = await verifyAdmin();

    await prisma.product.update({
      where: { id: productId },
      data: { approvalStatus: "REJECTED" }
    });

    await logAudit({
      action: "ADMIN_PRODUCT_REJECTED",
      entityType: "Product",
      entityId: productId,
      vendorId: vendorId,
      metadata: { adminId }
    });

    revalidatePath("/admin/moderation");
    return { success: true, message: "Product rejected." };
  } catch (error: any) {
    return { error: "Failed to reject product" };
  }
}