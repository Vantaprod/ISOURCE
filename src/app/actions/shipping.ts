"use server";

import { prisma } from "@/lib/prisma";
import { calculateShipmentWeightGrams, calculateRateKobo, type CartItemForShipping } from "@/lib/shipping/calculator";

export async function getShippingQuote(args: {
  items: { productId: string; quantity: number }[];
  customerState: string;
}) {
  try {
    // 1. Fetch products + vendor details to know where they are shipping from
    const productIds = args.items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { vendor: { select: { id: true, name: true, dispatchState: true } } }
    });

    // 2. Group items by Vendor
    const vendorGroups = new Map<string, { vendorName: string, items: CartItemForShipping[] }>();

    for (const item of args.items) {
      const prod = dbProducts.find((p) => p.id === item.productId);
      if (!prod) continue;

      if (!vendorGroups.has(prod.vendorId)) {
        vendorGroups.set(prod.vendorId, { vendorName: prod.vendor.name, items: [] });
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

    // 3. Find the destination Zone
    const zone = await prisma.shippingZone.findFirst({
      where: { isActive: true, states: { has: args.customerState } },
    });

    if (!zone) return { error: "We do not currently deliver to this state." };

    // 4. Calculate fee for each vendor group
    const quotes = [];

    for (const [vendorId, group] of vendorGroups.entries()) {
      const weightGrams = calculateShipmentWeightGrams(group.items);

      const rates = await prisma.shippingRate.findMany({
        where: {
          zoneId: zone.id,
          minWeightGrams: { lte: weightGrams },
          maxWeightGrams: { gte: weightGrams },
          provider: { isActive: true },
        },
        include: { provider: true },
        orderBy: { basePriceKobo: "asc" },
      });

      // If we don't have a specific rate for this vendor's weight, fallback to the cheapest base rate
      const bestRate = rates.length > 0 ? rates[0] : await prisma.shippingRate.findFirst({
        where: { zoneId: zone.id, provider: { isActive: true } },
        include: { provider: true },
        orderBy: { basePriceKobo: "asc" }
      });

      if (!bestRate) {
         return { error: `No shipping available for items from ${group.vendorName}.` };
      }

      const feeKobo = calculateRateKobo(
        weightGrams,
        bestRate.basePriceKobo,
        bestRate.pricePerKgKobo,
        bestRate.pickupDiscountKobo,
        false
      );

      quotes.push({
        vendorId,
        vendorName: group.vendorName,
        weightGrams,
        feeKobo: Number(feeKobo),
      });
    }

    const totalFeeKobo = quotes.reduce((sum, q) => sum + q.feeKobo, 0);

    return {
      ok: true as const,
      quotes, // Array of fees per vendor
      totalFeeKobo,
      zoneName: zone.name,
    };
  } catch (e: any) {
    console.error("[getShippingQuote]", e);
    return { error: "Failed to calculate shipping." };
  }
}