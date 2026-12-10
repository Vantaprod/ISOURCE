import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Delete Beauty
    const beauty = await prisma.category.findFirst({ where: { name: { contains: "Beauty", mode: "insensitive" } } });
    if (beauty) {
      const fallback = await prisma.category.findFirst({ where: { slug: "uncategorized" } });
      if (fallback) {
         await prisma.product.updateMany({ where: { categoryId: beauty.id }, data: { categoryId: fallback.id } });
      }
      await prisma.category.deleteMany({ where: { parentId: beauty.id } });
      await prisma.category.delete({ where: { id: beauty.id } });
    }
    
    // Ensure Lithium exists
    const solar = await prisma.category.findFirst({ where: { slug: "solar-power" } });
    if (solar) {
      const lithium = await prisma.category.findFirst({ where: { slug: "lithium-batteries" } });
      if (!lithium) {
         await prisma.category.create({ data: { name: "Lithium Batteries", slug: "lithium-batteries", shortName: "Lithium", parentId: solar.id } });
      }
    }
    
    return NextResponse.json({ success: true, message: "Production DB fixed!" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}