"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function updateVendorOrderStatus(data: {
  vendorOrderId: string;
  status: "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  trackingNumber?: string;
  carrier?: string;
}) {
  try {
    const session = await getSession();
    if (!session?.userId) return { error: "Unauthorized" };

    const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
    if (!vendor) return { error: "Vendor not found" };

    // 1. Verify ownership
    const vendorOrder = await prisma.financeVendorOrder.findUnique({
      where: { id: data.vendorOrderId },
    });

    if (!vendorOrder || vendorOrder.vendorId !== vendor.id) {
      return { error: "Order not found or access denied." };
    }

    await prisma.$transaction(async (tx) => {
      // 2. Update the specific Vendor Order
      await tx.financeVendorOrder.update({
        where: { id: data.vendorOrderId },
        data: { status: data.status },
      });

      // 3. Update the FinanceDelivery tracking info
      if (data.trackingNumber || data.carrier) {
        await tx.financeDelivery.updateMany({
          where: { vendorOrderId: data.vendorOrderId },
          data: {
            trackingNumber: data.trackingNumber,
            deliveryMethod: data.carrier || "COURIER",
            ...(data.status === "SHIPPED" ? { status: "IN_TRANSIT" } : {}),
            ...(data.status === "DELIVERED" ? { status: "DELIVERED" } : {}),
          },
        });
      }

      // 4. Check all sub-orders to update the Parent Order status
      const allSubOrders = await tx.financeVendorOrder.findMany({
        where: { orderId: vendorOrder.orderId },
      });

      const statuses = allSubOrders.map((o) => o.status);
      let parentStatus: any = "PROCESSING";

      if (statuses.every((s) => s === "CANCELLED")) {
        parentStatus = "CANCELLED";
      } else if (statuses.every((s) => s === "DELIVERED")) {
        parentStatus = "DELIVERED";
      } else if (statuses.every((s) => s === "SHIPPED" || s === "DELIVERED")) {
        parentStatus = "SHIPPED";
      } else if (statuses.some((s) => s === "PROCESSING" || s === "SHIPPED")) {
        parentStatus = "PROCESSING";
      }

      // 5. Update the parent order the customer sees
      await tx.order.update({
        where: { id: vendorOrder.orderId },
        data: { status: parentStatus },
      });
    });

    // 6. Purge the cache so both Vendor and Customer see the update instantly
    revalidatePath(`/vendor/orders/${data.vendorOrderId}`);
    revalidatePath("/vendor/orders");
    revalidatePath("/account/orders");
    revalidatePath("/admin/orders");
    
    return { success: true };
  } catch (error: any) {
    console.error("Vendor order update failed:", error);
    return { error: "Failed to update order." };
  }
}