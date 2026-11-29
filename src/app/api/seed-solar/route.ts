import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let solar = await prisma.category.findFirst({ where: { slug: "solar-power" } });
    if (!solar) {
      solar = await prisma.category.create({ data: { name: "Solar & Power", slug: "solar-power" } });
    }

    const subs = [
      { name: "Solar Panels", slug: "solar-panels" },
      { name: "Inverters", slug: "inverters" },
      { name: "Lithium Batteries", slug: "lithium-batteries" },
      { name: "Charge Controllers", slug: "charge-controllers" },
    ];

    for (const sub of subs) {
      const exists = await prisma.category.findUnique({ where: { slug: sub.slug } });
      if (!exists) await prisma.category.create({ data: { ...sub, parentId: solar.id } });
    }

    let accessories = await prisma.category.findFirst({ where: { slug: "solar-accessories" } });
    if (!accessories) {
      accessories = await prisma.category.create({ data: { name: "Solar Accessories", slug: "solar-accessories", parentId: solar.id } });
    }

    const accs = [
      { name: "Combiner Boxes", slug: "combiner-boxes" },
      { name: "Fuses & Breakers", slug: "fuses-breakers" },
      { name: "Changeover Switches", slug: "changeover-switches" },
      { name: "Fire Extinguishers", slug: "fire-extinguishers" },
    ];

    for (const acc of accs) {
      const exists = await prisma.category.findUnique({ where: { slug: acc.slug } });
      if (!exists) await prisma.category.create({ data: { ...acc, parentId: accessories.id } });
    }

    return NextResponse.json({ success: true, message: "Solar categories seeded!" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}