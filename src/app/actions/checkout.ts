"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function processCheckout(data: { 
  items: any[], 
  customerState: string, 
  shippingQuotes: { vendorId: string, feeKobo: number }[],
  shippingFirstName: string,
  shippingLastName: string,
  shippingAddress: string,
  shippingCity: string,
  shippingPhone: string,
  deliveryType: "DELIVERY" | "PICKUP",
  paymentMethod: string
}) {
  const session = await getSession();
  if (!session?.userId) return { error: "Please log in to checkout" };

  try {
    const { items, customerState, shippingQuotes, shippingFirstName, shippingLastName, shippingAddress, shippingCity, shippingPhone, deliveryType, paymentMethod } = data;

    let totalSubtotalKobo = 0;
    const totalShippingKobo = shippingQuotes.reduce((sum, q) => sum + q.feeKobo, 0);
    const validatedItems: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { vendor: true }
      });

      if (!product || product.approvalStatus !== "APPROVED") return { error: `Product is no longer available.` };
      if (product.stock < item.quantity) return { error: `Not enough stock for ${product.name}.` };

      const unitKobo = item.variantId 
        ? (await prisma.productVariant.findUnique({ where: { id: item.variantId } }))?.priceKobo || product.priceKobo
        : product.priceKobo;

      totalSubtotalKobo += unitKobo * item.quantity;
      
      validatedItems.push({ 
        productId: product.id, 
        productName: product.name, 
        vendorId: product.vendorId, 
        quantity: item.quantity, 
        unitKobo, 
        lineTotal: unitKobo * item.quantity,
        variantId: item.variantId || null,
        sku: product.sku,
        commissionRate: product.vendor.commissionRate // ✅ Grab the vendor's commission rate
      });
    }

    const totalKobo = totalSubtotalKobo + totalShippingKobo;
    const orderNumber = `ORD-${Date.now()}`;

    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          user: { connect: { id: session.userId } },
          totalKobo,
          subtotalKobo: totalSubtotalKobo,
          deliveryKobo: totalShippingKobo,
          status: "PENDING",
          deliveryMethod: deliveryType === "PICKUP" ? "pickup" : "home-delivery",
          paymentMethod: paymentMethod as any,
          shippingFirstName,
          shippingLastName,
          shippingStreet: deliveryType === "PICKUP" ? "PICKUP" : shippingAddress,
          shippingCity,
          shippingPhone,
          shippingState: customerState,
        }
      });

      for (const item of validatedItems) {
        await tx.orderItem.create({
          data: { 
            orderId: order.id, 
            productId: item.productId, 
            productName: item.productName, 
            qty: item.quantity, 
            unitKobo: item.unitKobo, 
            lineTotalKobo: item.lineTotal,
            vendorId: item.vendorId,
            variantId: item.variantId,
            sku: item.sku
          }
        });
      }

      const vendorGroups = validatedItems.reduce((acc, item) => {
        if (!acc[item.vendorId]) acc[item.vendorId] = [];
        acc[item.vendorId].push(item);
        return acc;
      }, {} as Record<string, typeof validatedItems>);

      for (const [vendorId, vendorItems] of Object.entries(vendorGroups) as [string, any[]][]) {
        const vendorSubtotal = vendorItems.reduce((sum, i) => sum + i.lineTotal, 0);
        const vendorShipping = shippingQuotes.find(q => q.vendorId === vendorId)?.feeKobo || 0;
        
        // ✅ Calculate commission and net earnings
        const commissionRate = vendorItems[0].commissionRate || 10;
        const commissionKobo = Math.round(vendorSubtotal * (commissionRate / 100));
        const vendorNetKobo = vendorSubtotal - commissionKobo;
        
        await tx.financeVendorOrder.create({
          data: { 
            orderId: order.id, 
            vendorId, 
            orderNumber, 
            subtotalKobo: vendorSubtotal, 
            totalKobo: vendorSubtotal + vendorShipping, 
            commissionKobo: BigInt(commissionKobo), // ✅ Added
            vendorNetKobo: BigInt(vendorNetKobo),   // ✅ Added
            status: "PENDING" 
          }
        });
      }

      return order;
    });

    return { success: true, orderNumber: newOrder.orderNumber, orderId: newOrder.id };
  } catch (error: any) {
    console.error("Checkout failed:", error);
    return { error: error.message || "Failed to process checkout." };
  }
}