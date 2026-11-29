import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let solar = await prisma.category.findUnique({ where: { slug: "solar-power" } });
    if (!solar) {
      solar = await prisma.category.create({ 
        data: { name: "Solar & Power", slug: "solar-power", shortName: "Solar" } 
      });
    }

    const existing = await prisma.category.findUnique({ where: { slug: "lithium-batteries" } });
    if (!existing) {
      await prisma.category.create({
        data: { 
          name: "Lithium Batteries", 
          slug: "lithium-batteries", 
          shortName: "Lithium", 
          parentId: solar.id 
        }
      });
    }
    return NextResponse.json({ success: true, message: "Lithium Batteries successfully added under Solar & Power!" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}