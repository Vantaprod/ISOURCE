import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let messages: string[] = [];

    // 1. FIND BEAUTY CATEGORY
    const beauty = await prisma.category.findFirst({
      where: { name: { contains: "Beauty", mode: "insensitive" } }
    });

    if (beauty) {
      // Find or create a safe fallback category
      let fallback = await prisma.category.findFirst({ where: { slug: "uncategorized" } });
      if (!fallback) {
        fallback = await prisma.category.create({
          data: { name: "Uncategorized", slug: "uncategorized", shortName: "Uncategorized" }
        });
      }

      // Reassign any products to the fallback category
      await prisma.product.updateMany({
        where: { categoryId: beauty.id },
        data: { categoryId: fallback.id }
      });

      // Now it is safe to delete the children and the parent
      await prisma.category.deleteMany({ where: { parentId: beauty.id } });
      await prisma.category.delete({ where: { id: beauty.id } });
      messages.push("Reassigned products and deleted Beauty & Personal Care");
    }

    // 2. ENSURE LITHIUM BATTERIES EXISTS UNDER SOLAR
    let solar = await prisma.category.findFirst({
      where: { slug: "solar-power" }
    });

    if (!solar) {
      solar = await prisma.category.create({
        data: { name: "Solar & Power", slug: "solar-power", shortName: "Solar" }
      });
      messages.push("Created Solar & Power");
    }

    const lithium = await prisma.category.findFirst({
      where: { slug: "lithium-batteries" }
    });

    if (!lithium) {
      await prisma.category.create({
        data: { 
          name: "Lithium Batteries", 
          slug: "lithium-batteries", 
          shortName: "Lithium", 
          parentId: solar.id 
        }
      });
      messages.push("Created Lithium Batteries under Solar");
    } else if (lithium.parentId !== solar.id) {
      await prisma.category.update({
        where: { id: lithium.id },
        data: { parentId: solar.id }
      });
      messages.push("Moved existing Lithium Batteries to Solar");
    }

    return NextResponse.json({ success: true, messages });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}