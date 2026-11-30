import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Laptop, Monitor, Wifi, Smartphone, Headphones, Camera, Cable,
  Printer, HardDrive, Gamepad2, Watch, Keyboard, Mouse, Speaker,
  Tv, Plug, Grid, Package, ShoppingCart, Sun, Car, Shirt, Sparkles
} from "lucide-react";

function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  
  if (n.includes("laptop") || n.includes("computer")) return <Laptop size={24} />;
  if (n.includes("printer")) return <Printer size={24} />;
  if (n.includes("monitor") || n.includes("screen") || n.includes("display")) return <Monitor size={24} />;
  if (n.includes("access point") || n.includes("network") || n.includes("wifi") || n.includes("router")) return <Wifi size={24} />;
  if (n.includes("camera")) return <Camera size={24} />;
  if (n.includes("adapter") || n.includes("cable") || n.includes("cord")) return <Cable size={24} />;
  if (n.includes("phone") || n.includes("mobile")) return <Smartphone size={24} />;
  if (n.includes("audio") || n.includes("headphone") || n.includes("speaker") || n.includes("earbud")) return <Headphones size={24} />;
  if (n.includes("drive") || n.includes("storage") || n.includes("ssd") || n.includes("hdd")) return <HardDrive size={24} />;
  if (n.includes("gaming") || n.includes("console") || n.includes("controller")) return <Gamepad2 size={24} />;
  if (n.includes("watch") || n.includes("wearable")) return <Watch size={24} />;
  if (n.includes("keyboard")) return <Keyboard size={24} />;
  if (n.includes("mouse")) return <Mouse size={24} />;
  if (n.includes("tv") || n.includes("television")) return <Tv size={24} />;
  if (n.includes("power") || n.includes("plug") || n.includes("charger")) return <Plug size={24} />;
  if (n.includes("accessory") || n.includes("combo") || n.includes("kit") || n.includes("pack")) return <Package size={24} />;
  
  if (n.includes("solar") || n.includes("power")) return <Sun size={24} />;
  if (n.includes("automotive") || n.includes("car")) return <Car size={24} />;
  if (n.includes("grocer")) return <ShoppingCart size={24} />;
  if (n.includes("beauty") || n.includes("care")) return <Sparkles size={24} />;
  if (n.includes("fashion") || n.includes("clothing")) return <Shirt size={24} />;
  
  return <Grid size={24} />;
}

export async function CategoryStrip() {
  const categories = await prisma.category.findMany({
    take: 12,
    orderBy: { name: "asc" }
  });

  if (categories.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-white hover:border-primary transition-colors hover:shadow-sm"
          >
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors">
              {getCategoryIcon(cat.name)}
            </div>
            <span className="text-xs font-semibold text-center text-charcoal line-clamp-2">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}