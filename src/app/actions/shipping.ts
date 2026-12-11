"use server";

import { prisma } from "@/lib/prisma";
import { getKongaShippingQuote } from "@/lib/shipping/konga";
import { calculateShipmentWeightGrams, type CartItemForShipping } from "@/lib/shipping/calculator";

export async function getShippingQuote(args: {
  items: { productId: string; quantity: number }[];
  customerState: string;
}) {
  try {
    const productIds = args.items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { vendor: { select: { id: true, name: true, dispatchState: true } } }
    });

    const vendorGroups = new Map<string, { vendorName: string, vendorState: string, items: CartItemForShipping[] }>();

    for (const item of args.items) {
      const prod = dbProducts.find((p) => p.id === item.productId);
      if (!prod) continue;

      if (!vendorGroups.has(prod.vendorId)) {
        vendorGroups.set(prod.vendorId, { 
          vendorName: prod.vendor.name, 
          vendorState: prod.vendor.dispatchState || "Lagos", 
          items: [] 
        });
      }

      vendorGroups.get(prod.vendorId)!.items.push({
        productId: prod.id,
        quantity: item.quantity,
        weightGrams: prod.weightGrams ?? 500,
        lengthCm: prod.lengthCm ?? 10,
        widthCm: prod.widthCm ?? 10,
        heightCm: prod.heightCm ?? 10,
      });
    }

    const quotes = [];

    for (const [vendorId, group] of vendorGroups.entries()) {
      const weightGrams = calculateShipmentWeightGrams(group.items);
      const weightKg = Math.max(1, Math.ceil(weightGrams / 1000)); // Konga likely uses KG

      try {
        const kongaRes = await getKongaShippingQuote({
          originState: group.vendorState,
          originLga: group.vendorState, // Fallback: Using State as LGA until Konga IDs are mapped
          destinationState: args.customerState,
          destinationLga: args.customerState, // Fallback
          weightKg,
        });

        // Note: Adjust `kongaRes.data.fee` to match Konga's actual response structure
        const feeKobo = (kongaRes.data?.fee || 0) * 100;

        quotes.push({
          vendorId,
          vendorName: group.vendorName,
          weightGrams,
          feeKobo,
        });
      } catch (err) {
        console.error(`Konga shipping failed for vendor ${group.vendorName}:`, err);
        return { error: `Failed to calculate shipping for ${group.vendorName}.` };
      }
    }

    const totalFeeKobo = quotes.reduce((sum, q) => sum + q.feeKobo, 0);

    return {
      ok: true as const,
      quotes,
      totalFeeKobo,
      zoneName: "Konga Nationwide",
    };
  } catch (e: any) {
    console.error("[getShippingQuote]", e);
    return { error: "Failed to calculate shipping." };
  }
}