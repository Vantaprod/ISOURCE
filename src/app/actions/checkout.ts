"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { generateFinanceDeliveriesForOrder } from "./generate-deliveries";
import { getPaymentSettings } from "@/lib/payment-settings";
import { hasAcceptedTerms } from "@/lib/terms";

export async function processCheckout(data: {
  items: any[];
  customerState: string;
  shippingQuotes: { vendorId: string; feeKobo: number }[];
  shippingFirstName: string;
  shippingLastName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPhone: string;
  deliveryType: "DELIVERY" | "PICKUP";
  paymentMethod: string;
  walletAmountKobo?: number;
}) {
  const session = await getSession();
  if (!session?.userId) return { error: "Please log in to checkout" };

  // ✅ Terms & Conditions gate (server-side)
  if (!(await hasAcceptedTerms())) {
    return {
      error:
        "You must accept the Terms & Conditions before checkout. Please refresh the page and accept the terms to continue.",
    };
  }

  // 🚦 Server-side enforcement of admin payment method toggles
  try {
    const paymentSettings = await getPaymentSettings();

    if (
      data.paymentMethod === "MANUAL" &&
      !paymentSettings.payOnPickupEnabled
    ) {
      return {
        error:
          "Pay on Pickup (Cash/Transfer) is coming soon and is currently unavailable. Please use Pay Now (Online).",
      };
    }

    if (
      data.paymentMethod === "PAYSTACK" &&
      !paymentSettings.payNowEnabled
    ) {
      return {
        error:
          "Online payment is currently disabled. Please choose another available payment method.",
      };
    }
  } catch (err) {
    console.error("[processCheckout] failed to load payment settings:", err);
  }

  try {
    const {
      items,
      customerState,
      shippingQuotes,
      shippingFirstName,
      shippingLastName,
      shippingAddress,
      shippingCity,
      shippingPhone,
      deliveryType,
      paymentMethod,
      walletAmountKobo,
    } = data;

    let totalSubtotalKobo = 0;
    const totalShippingKobo = shippingQuotes.reduce(
      (sum, q) => sum + q.feeKobo,
      0
    );
    const validatedItems: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { vendor: true },
      });

      if (!product || product.approvalStatus !== "APPROVED")
        return { error: `Product is no longer available.` };
      if (product.stock < item.quantity)
        return { error: `Not enough stock for ${product.name}.` };

      const unitKobo = item.variantId
        ? (await prisma.productVariant.findUnique({
            where: { id: item.variantId },
          }))?.priceKobo || product.priceKobo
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
        commissionRate: product.vendor.commissionRate,
      });
    }

    const totalKobo = totalSubtotalKobo + totalShippingKobo;
    const orderNumber = `ORD-${Date.now()}`;

    // Verify wallet balance
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { walletBalanceKobo: true },
    });
    if (!user) return { error: "User not found" };

    const requestedWallet = Math.max(0, Math.floor(walletAmountKobo || 0));
    const walletAmount = Math.min(
      requestedWallet,
      Number(user.walletBalanceKobo),
      totalKobo
    );
    const remainingKobo = totalKobo - walletAmount;
    const walletCoversAll = remainingKobo === 0 && walletAmount > 0;

    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          user: { connect: { id: session.userId } },
          totalKobo,
          subtotalKobo: totalSubtotalKobo,
          deliveryKobo: totalShippingKobo,
          status: walletCoversAll ? "PROCESSING" : "PENDING",
          deliveryMethod:
            deliveryType === "PICKUP" ? "pickup" : "home-delivery",
          paymentMethod: paymentMethod as any,
          shippingFirstName,
          shippingLastName,
          shippingStreet:
            deliveryType === "PICKUP" ? "PICKUP" : shippingAddress,
          shippingCity,
          shippingPhone,
          shippingState: customerState,
          walletUsedKobo: BigInt(walletAmount),
        },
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
            sku: item.sku,
          },
        });
      }

      const vendorGroups = validatedItems.reduce(
        (acc, item) => {
          if (!acc[item.vendorId]) acc[item.vendorId] = [];
          acc[item.vendorId].push(item);
          return acc;
        },
        {} as Record<string, typeof validatedItems>
      );

      for (const [vendorId, vendorItems] of Object.entries(
        vendorGroups
      ) as [string, any[]][]) {
        const vendorSubtotal = vendorItems.reduce(
          (sum, i) => sum + i.lineTotal,
          0
        );
        const vendorShipping =
          shippingQuotes.find((q) => q.vendorId === vendorId)?.feeKobo || 0;
        const commissionRate = vendorItems[0].commissionRate || 10;
        const commissionKobo = Math.round(
          vendorSubtotal * (commissionRate / 100)
        );
        const vendorNetKobo = vendorSubtotal - commissionKobo;

        await tx.financeVendorOrder.create({
          data: {
            orderId: order.id,
            vendorId,
            orderNumber,
            subtotalKobo: vendorSubtotal,
            totalKobo: vendorSubtotal + vendorShipping,
            commissionKobo: BigInt(commissionKobo),
            vendorNetKobo: BigInt(vendorNetKobo),
            status: walletCoversAll ? "PROCESSING" : "PENDING",
          },
        });
      }

      // Deduct wallet if used
      if (walletAmount > 0) {
        await tx.user.update({
          where: { id: session.userId },
          data: {
            walletBalanceKobo: { decrement: BigInt(walletAmount) },
          },
        });

        await tx.walletTransaction.create({
          data: {
            userId: session.userId,
            amountKobo: BigInt(-walletAmount),
            type: "PURCHASE",
            status: "SUCCESSFUL",
            reference: `WALLET-${orderNumber}`,
            description: `Wallet payment for order ${orderNumber}`,
          },
        });
      }

      // If fully covered, create manual FinancePayment record
      if (walletCoversAll) {
        await tx.financePayment.create({
          data: {
            orderId: order.id,
            customerId: session.userId,
            provider: "MANUAL",
            status: "SUCCESSFUL",
            reference: `WALLET-${orderNumber}`,
            amountKobo: BigInt(totalKobo),
            paidAt: new Date(),
          },
        });
      }

      return order;
    });

    // Generate deliveries if fully paid by wallet (webhook won't fire)
    if (walletCoversAll) {
      try {
        await generateFinanceDeliveriesForOrder(newOrder.id);
      } catch (e) {
        console.error("[processCheckout] Delivery generation failed:", e);
      }
    }

    return {
      success: true,
      orderNumber: newOrder.orderNumber,
      orderId: newOrder.id,
      walletUsedKobo: walletAmount,
      remainingKobo,
      requiresPayment: remainingKobo > 0,
    };
  } catch (error: any) {
    console.error("Checkout failed:", error);
    return { error: error.message || "Failed to process checkout." };
  }
}