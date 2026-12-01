"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function updateVendorOrderStatus(orderId: string, newStatus: string) {
  try {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
    if (!vendor) throw new Error("Vendor not found");

    // Verify this order belongs to the vendor
    const vendorOrder = await prisma.financeVendorOrder.findUnique({
      where: { id: orderId, vendorId: vendor.id }
    });

    if (!vendorOrder) throw new Error("Order not found or unauthorized");

    await prisma.financeVendorOrder.update({
      where: { id: orderId },
      data: { status: newStatus as any }
    });

    // If all vendor orders for this main order are delivered, update the main order status
    if (newStatus === "DELIVERED") {
      const allVendorOrders = await prisma.financeVendorOrder.findMany({
        where: { orderId: vendorOrder.orderId }
      });
      const allDelivered = allVendorOrders.every(vo => vo.status === "DELIVERED");
      if (allDelivered) {
        await prisma.order.update({
          where: { id: vendorOrder.orderId },
          data: { status: "DELIVERED" }
        });
      }
    }

    revalidatePath(`/vendor/orders/${orderId}`);
    revalidatePath("/vendor/orders");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to update status" };
  }
}