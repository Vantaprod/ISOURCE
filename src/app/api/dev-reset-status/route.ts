import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({ select: { id: true, name: true, approvalStatus: true } });
    
    if (products.length === 0) {
      return NextResponse.json({ message: "No products in database. Please create one first." });
    }

    // Force the first product to be PENDING for testing
    const updated = await prisma.product.update({
      where: { id: products[0].id },
      data: { approvalStatus: "PENDING" }
    });

    return NextResponse.json({ 
      success: true,
      message: `Successfully forced '${updated.name}' to PENDING status. You can now check the Admin Moderation page.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}