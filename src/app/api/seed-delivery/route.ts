import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const req = await prisma.deliveryRequest.create({
      data: {
        orderId: "ORD-TEST-" + Date.now(),
        vendorId: "test-vendor-id",
        pickupAddress: "Shop 4, Allen Avenue, Ikeja, Lagos",
        dropoffAddress: "15 Admiralty Way, Lekki Phase 1, Lagos",
        minFeeKobo: 200000, // ₦2,000
        maxFeeKobo: 450000, // ₦4,500
        status: "BIDDING"
      }
    });
    return NextResponse.json({ success: true, message: "Test delivery request created!", id: req.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}