import { prisma } from "@/lib/prisma";
import { MediaPageForm } from "./MediaPageForm";
import { HeroSlidesManager } from "./HeroSlidesManager";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const settings = await prisma.siteSetting.findFirst();
  const heroSlides = await prisma.heroBanner.findMany({
    where: { isActive: true },
    orderBy: { position: "asc" }
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Media Page</h1>
      <p className="text-slate-500 mb-8">Manage the large promotional images and banners shown on the homepage.</p>
      
      {/* 1. Hero Slider Section */}
      <HeroSlidesManager initialSlides={heroSlides} />

      {/* 2. Static Promos Section */}
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-slate-900">Promotional Banners</h2>
        <p className="text-sm text-slate-500">Manage the static promotional blocks below the slider.</p>
      </div>
      <MediaPageForm initialData={settings} />
    </div>
  );
}