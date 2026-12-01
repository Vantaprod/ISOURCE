"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export async function processCheckout(data: { items: any[], customerState: string, shippingFeeKobo: number }) {
  const session = await getSession();
  if (!session?.userId) return { error: "Please log in to checkout" };

  try {
    const { items, customerState, shippingFeeKobo } = data;

    // 1. Validate all products and calculate totals securely on the server
    let subtotalKobo = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { vendor: true }
      });

      if (!product || product.approvalStatus !== "APPROVED") {
        return { error: `Product is no longer available.` };
      }

      if (product.stock < item.quantity) {
        return { error: `Not enough stock for ${product.name}. Only ${product.stock} left.` };
      }

      const unitKobo = item.variantId 
        ? (await prisma.productVariant.findUnique({ where: { id: item.variantId } }))?.priceKobo || product.priceKobo
        : product.priceKobo;

      const lineTotal = unitKobo * item.quantity;
      subtotalKobo += lineTotal;

      validatedItems.push({
        productId: product.id,
        vendorId: product.vendorId,
        quantity: item.quantity,
        unitKobo,
        lineTotal,
      });
    }

    const totalKobo = subtotalKobo + shippingFeeKobo;
    const orderNumber = `ORD-${Date.now()}`;

    // 2. Create the Order and associated records in a transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      // Create the main order
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session.userId,
          totalKobo,
          shippingFeeKobo,
          status: "PENDING",
        }
      });

      // Create Order Items & Update Stock
      for (const item of validatedItems) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPriceKobo: item.unitKobo,
          }
        });

        // Deduct stock
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
      }

      // Create Vendor Orders (Split the order by vendor)
      const vendorGroups = validatedItems.reduce((acc, item) => {
        if (!acc[item.vendorId]) acc[item.vendorId] = [];
        acc[item.vendorId].push(item);
        return acc;
      }, {} as Record<string, typeof validatedItems>);

      for (const [vendorId, vendorItems] of Object.entries(vendorGroups)) {
        const vendorSubtotal = vendorItems.reduce((sum, i) => sum + i.lineTotal, 0);
        await tx.financeVendorOrder.create({
          data: {
            orderId: order.id,
            vendorId,
            orderNumber,
            subtotalKobo: vendorSubtotal,
            status: "PENDING",
          }
        });
      }

      return order;
    });

    return { success: true, orderNumber: newOrder.orderNumber };

  } catch (error: any) {
    console.error("Checkout error:", error);
    return { error: error.message || "Failed to process checkout." };
  }
}