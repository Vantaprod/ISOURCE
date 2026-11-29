import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = [
      // Electronics
      { name: "Electronics", slug: "electronics", icon: "Tv" },
      { name: "Phones & Accessories", slug: "phones-accessories", icon: "Smartphone" },
      { name: "Computers & Laptops", slug: "computers-laptops", icon: "Laptop" },
      { name: "Audio & Headphones", slug: "audio-headphones", icon: "Headphones" },
      { name: "Cameras & Photography", slug: "cameras-photography", icon: "Camera" },
      { name: "Gaming & Consoles", slug: "gaming-consoles", icon: "Gamepad2" },
      
      // Fashion
      { name: "Fashion", slug: "fashion", icon: "Shirt" },
      { name: "Women's Clothing", slug: "womens-clothing", icon: "Shirt" },
      { name: "Men's Clothing", slug: "mens-clothing", icon: "Shirt" },
      { name: "Shoes & Sneakers", slug: "shoes-sneakers", icon: "Footprints" },
      { name: "Bags & Accessories", slug: "bags-accessories", icon: "Briefcase" },
      { name: "Watches & Jewelry", slug: "watches-jewelry", icon: "Watch" },

      // Home & Kitchen
      { name: "Home & Kitchen", slug: "home-kitchen", icon: "Home" },
      { name: "Furniture", slug: "furniture", icon: "Armchair" },
      { name: "Kitchen & Dining", slug: "kitchen-dining", icon: "Utensils" },
      { name: "Home Decor", slug: "home-decor", icon: "Lamp" },
      { name: "Bedding & Bath", slug: "bedding-bath", icon: "Bed" },

      // Health & Beauty
      { name: "Health & Beauty", slug: "health-beauty", icon: "Sparkles" },
      { name: "Skincare", slug: "skincare", icon: "Droplets" },
      { name: "Makeup", slug: "makeup", icon: "Palette" },
      { name: "Personal Care", slug: "personal-care", icon: "HeartPulse" },

      // Groceries
      { name: "Groceries & Food", slug: "groceries-food", icon: "ShoppingCart" },
      { name: "Beverages", slug: "beverages", icon: "Coffee" },
      { name: "Snacks & Sweets", slug: "snacks-sweets", icon: "Cookie" },
      
      // Automotive
      { name: "Automotive", slug: "automotive", icon: "Car" },
      { name: "Car Parts", slug: "car-parts", icon: "Wrench" },
      { name: "Car Care", slug: "car-care", icon: "Sparkles" },
    ];

    let added = 0;
    for (const cat of categories) {
      const exists = await prisma.category.findUnique({ where: { slug: cat.slug } });
      if (!exists) {
        await prisma.category.create({ data: cat });
        added++;
      }
    }

    return NextResponse.json({ success: true, message: `Added ${added} new categories!` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}