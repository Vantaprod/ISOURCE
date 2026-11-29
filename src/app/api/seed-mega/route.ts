import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const upsertCat = async (name: string, slug: string, parentId: string | null = null) => {
      try {
        let cat: any = await prisma.category.findUnique({ where: { slug } });
        if (!cat) {
          // Generate a shortName automatically from the name
          const shortName = name.length > 15 ? name.substring(0, 15) : name;
          
          cat = await prisma.category.create({ 
            data: { name, slug, shortName, parentId } 
          });
        }
        return cat;
      } catch (err: any) {
        throw new Error(`Failed on category '${slug}': ${err.message}`);
      }
    };

    // 1. FASHION
    const fashion = await upsertCat("Fashion", "fashion");
    await upsertCat("Men's Clothing", "mens-clothing", fashion.id);
    await upsertCat("Women's Clothing", "womens-clothing", fashion.id);
    await upsertCat("Shoes", "shoes", fashion.id);
    await upsertCat("Bags & Accessories", "bags", fashion.id);
    await upsertCat("Watches", "watches", fashion.id);

    // 2. HOME & OFFICE
    const home = await upsertCat("Home & Office", "home-office");
    const kitchen = await upsertCat("Kitchen & Dining", "kitchen-dining", home.id);
    await upsertCat("Cookware", "cookware", kitchen.id);
    await upsertCat("Utensils & Spoons", "utensils", kitchen.id);
    await upsertCat("Plates & Bowls", "plates", kitchen.id);
    const living = await upsertCat("Furniture & Decor", "furniture", home.id);
    await upsertCat("Chairs & Sofas", "chairs", living.id);
    await upsertCat("TVs & Electronics", "tvs", home.id);

    // 3. AUTOMOTIVE
    const auto = await upsertCat("Automotive", "automotive");
    await upsertCat("Car Parts", "car-parts", auto.id);
    await upsertCat("Interior Accessories", "interior-auto", auto.id);
    await upsertCat("Exterior Accessories", "exterior-auto", auto.id);

    // 4. SOLAR & POWER
    const solar = await upsertCat("Solar & Power", "solar-power");
    await upsertCat("Solar Panels", "solar-panels", solar.id);
    await upsertCat("Inverters", "inverters", solar.id);
    await upsertCat("Lithium Batteries", "lithium-batteries", solar.id);
    const solarAcc = await upsertCat("Solar Accessories", "solar-accessories", solar.id);
    await upsertCat("Combiner Boxes", "combiner-boxes", solarAcc.id);
    await upsertCat("Fuses & Breakers", "fuses", solarAcc.id);
    await upsertCat("Changeover Switches", "changeover", solarAcc.id);
    await upsertCat("Fire Extinguishers", "fire-extinguishers", solarAcc.id);

    return NextResponse.json({ success: true, message: "All deep categories seeded successfully!" });
  } catch (error: any) {
    console.error("SEED ERROR:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}