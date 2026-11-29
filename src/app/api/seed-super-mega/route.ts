import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const upsertCat = async (name: string, slug: string, parentId: string | null = null) => {
      try {
        let cat: any = await prisma.category.findUnique({ where: { slug } });
        if (!cat) {
          const shortName = name.length > 15 ? name.substring(0, 15) : name;
          cat = await prisma.category.create({ data: { name, slug, shortName, parentId } });
        }
        return cat;
      } catch (err: any) {
        throw new Error(`Failed on category '${slug}': ${err.message}`);
      }
    };

    // FASHION
    const fashion = await upsertCat("Fashion", "fashion");
    
    const mens = await upsertCat("Men's Clothing", "mens-clothing", fashion.id);
    await upsertCat("Men's Shirts", "mens-shirts", mens.id);
    await upsertCat("Men's Trousers & Pants", "mens-pants", mens.id);
    await upsertCat("Men's Gym Wear", "mens-gym", mens.id);
    await upsertCat("Men's Swimwear", "mens-swim", mens.id);

    const womens = await upsertCat("Women's Clothing", "womens-clothing", fashion.id);
    await upsertCat("Women's Dresses", "womens-dresses", womens.id);
    await upsertCat("Women's Tops & Shirts", "womens-tops", womens.id);
    await upsertCat("Women's Trousers & Pants", "womens-pants", womens.id);
    await upsertCat("Women's Gym & Activewear", "womens-gym", womens.id);
    await upsertCat("Women's Swimwear & Bikinis", "womens-swim", womens.id);
    await upsertCat("Bras & Lingerie", "bras-lingerie", womens.id);

    const shoes = await upsertCat("Shoes", "shoes", fashion.id);
    await upsertCat("Sneakers", "sneakers", shoes.id);
    await upsertCat("Slippers", "slippers", shoes.id);
    await upsertCat("Formal Shoes", "formal-shoes", shoes.id);
    await upsertCat("Boots", "boots", shoes.id);
    await upsertCat("Sandals", "sandals", shoes.id);

    // HOME & OFFICE
    const home = await upsertCat("Home & Office", "home-office");
    const kitchen = await upsertCat("Kitchen & Dining", "kitchen-dining", home.id);
    await upsertCat("Cookware", "cookware", kitchen.id);
    await upsertCat("Utensils & Spoons", "utensils", kitchen.id);
    await upsertCat("Plates & Bowls", "plates", kitchen.id);

    return NextResponse.json({ success: true, message: "Super Mega Categories seeded successfully!" });
  } catch (error: any) {
    console.error("SEED ERROR:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}