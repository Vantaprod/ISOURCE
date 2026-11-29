import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // 1. Create Parent (Electronics)
    let electronics = await prisma.category.findUnique({ where: { slug: "electronics" } });
    if (!electronics) {
      electronics = await prisma.category.create({
        data: { name: "Electronics", slug: "electronics" }
      });
    }

    // 2. Create Sub-Parents
    let computers = await prisma.category.findUnique({ where: { slug: "computers" } });
    if (!computers) {
      computers = await prisma.category.create({
        data: { name: "Computers", slug: "computers", parentId: electronics.id }
      });
    }

    let phones = await prisma.category.findUnique({ where: { slug: "phones" } });
    if (!phones) {
      phones = await prisma.category.create({
        data: { name: "Phones & Tablets", slug: "phones", parentId: electronics.id }
      });
    }

    // 3. Create Leaf Categories (Level 3)
    const leaves = [
      { name: "Laptops", slug: "laptops", parentId: computers.id },
      { name: "Desktops", slug: "desktops", parentId: computers.id },
      { name: "Monitors", slug: "monitors", parentId: computers.id },
      { name: "Smartphones", slug: "smartphones", parentId: phones.id },
      { name: "Tablets", slug: "tablets", parentId: phones.id },
    ];

    let added = 0;
    for (const leaf of leaves) {
      const exists = await prisma.category.findUnique({ where: { slug: leaf.slug } });
      if (!exists) {
        await prisma.category.create({ data: leaf });
        added++;
      }
    }

    return NextResponse.json({ success: true, message: `Seeded hierarchy. Added ${added} leaf categories.` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}