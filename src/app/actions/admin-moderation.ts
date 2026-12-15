"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import ProductModerationEmail from "@/emails/ProductModeration";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://isource.ng";

// Ensure only admins can call this
async function requireAdmin() {
  const session = await getSession();
  if (!session?.userId) throw new Error("Unauthorized");
  
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (user?.role !== "ADMIN") throw new Error("Forbidden: Admins only");
  
  return user;
}

export async function adminModerateProduct(
  productId: string, 
  status: "APPROVED" | "REJECTED", 
  rejectionReason?: string
) {
  try {
    await requireAdmin();

    // 1. Update the product status
    const product = await prisma.product.update({
      where: { id: productId },
      data: { approvalStatus: status },
      include: { vendor: { include: { user: true } } }, // Get seller details
    });

    const sellerUserId = product.vendor.userId;
    const sellerEmail = product.vendor.user.email;
    const sellerName = product.vendor.user.name ?? "Seller";
    
    const publicPath = `/product/${product.slug}`;
    const issues = status === "REJECTED" ? [rejectionReason || "Product did not meet our guidelines."] : [];

    // 2. Send Notification
    if (status === "APPROVED") {
      await notify({
        userId: sellerUserId,
        title: "Product Approved",
        message: `Great news! Your product "${product.name}" (SKU: ${product.sku}) has been approved by an admin and is now live.`,
        type: "SYSTEM",
        linkUrl: publicPath,
      });
    } else {
      await notify({
        userId: sellerUserId,
        title: "Product Rejected",
        message: `Your product "${product.name}" (SKU: ${product.sku}) was rejected. Reason: ${issues[0]}`,
        type: "MODERATION",
        linkUrl: `/vendor/products/${product.id}/edit`,
      });
    }

    // 3. Send Email
    if (sellerEmail) {
      try {
        await sendEmail({
          to: sellerEmail,
          subject: status === "APPROVED" 
            ? `"${product.name}" is live on Isource!` 
            : `Action required: "${product.name}" was rejected`,
          react: ProductModerationEmail({
            sellerName,
            productName: product.name,
            sku: product.sku,
            status,
            issues,
            actionUrl: status === "APPROVED" ? `${APP_URL}${publicPath}` : `${APP_URL}/vendor/products`,
            actionLabel: status === "APPROVED" ? "View Product" : "Fix Product",
          }),
        });
      } catch (err) {
        console.error("[Admin Moderation] Email failed:", err);
      }
    }

    // 4. Refresh the Admin UI
    revalidatePath("/admin/moderation");
    revalidatePath("/admin/products");
    
    return { success: true, message: `Product ${status.toLowerCase()} successfully.` };
  } catch (error: any) {
    return { error: error.message || "Failed to moderate product" };
  }
}