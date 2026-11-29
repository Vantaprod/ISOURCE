import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // 1. Get or create a category
    let category = await prisma.category.findFirst();
    if (!category) {
      category = await prisma.category.create({ data: { name: "Test Category", slug: "test-category" } });
    }

    // 2. Get or create a vendor
    let vendor = await prisma.vendor.findFirst();
    if (!vendor) {
      const user = await prisma.user.create({ data: { email: `vendor${Date.now()}@test.com`, name: "Test Vendor", passwordHash: "x" } });
      vendor = await prisma.vendor.create({ data: { storeName: "Test Store", slug: `test-store-${Date.now()}`, userId: user.id, status: "APPROVED" } });
    }

    // 3. Create a pending product
    const product = await prisma.product.create({
      data: {
        name: "Premium Wireless Headphones",
        slug: `premium-wireless-headphones-${Date.now()}`,
        shortDescription: "High quality noise cancelling headphones.",
        description: "Experience true audio immersion with these premium noise-cancelling headphones. Perfect for travel and work.",
        sku: `SKU-${Date.now()}`,
        publicSku: `PUB-${Date.now()}`,
        priceKobo: 8500000,
        originalPriceKobo: 12000000,
        stock: 50,
        vendorId: vendor.id,
        categoryId: category.id,
        approvalStatus: "PENDING",
        specs: [],
        tags: [],
        images: { create: [{ url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop" }] }
      }
    });

    return NextResponse.json({ success: true, message: `Created PENDING product: ${product.name}` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}