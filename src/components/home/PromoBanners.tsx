import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

export async function PromoBanners() {
  const settings = await prisma.siteSetting.findFirst();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">
      
      {/* Solar Bundle Deals */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1c1c1c] text-white p-8 flex items-center justify-between group">
        <div className="relative z-10 max-w-[60%]">
          <h2 className="text-2xl font-extrabold mb-2">Solar Bundle Deals</h2>
          <p className="text-sm text-gray-300 mb-6">Complete solar kits for homes and businesses. Save more when you buy together.</p>
          <Link href="/bundles" className="inline-block bg-[#f97316] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-orange-600 transition-colors">
            Explore Bundles →
          </Link>
        </div>
        
        {/* Image or Fallback */}
        <div className="absolute right-0 top-0 bottom-0 w-[40%] bg-slate-800">
          {settings?.bundleImageUrl ? (
            <Image src={settings.bundleImageUrl} alt="Solar Bundles" fill className="object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 text-xs">Product Image</div>
          )}
        </div>
      </div>

      {/* Need Help Choosing */}
      <div className="relative overflow-hidden rounded-2xl bg-[#fff9f2] p-8 flex items-center justify-between group">
        <div className="relative z-10 max-w-[60%]">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Need Help Choosing?</h2>
          <p className="text-sm text-slate-500 mb-6">Our experts are here to guide you.</p>
          <Link href="/contact" className="inline-block bg-[#f97316] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-orange-600 transition-colors">
            Talk to Us →
          </Link>
        </div>
        
        {/* Image or Fallback */}
        <div className="absolute right-0 top-0 bottom-0 w-[40%] bg-slate-100">
          {settings?.helpImageUrl ? (
            <Image src={settings.helpImageUrl} alt="Help Choosing" fill className="object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Product Image</div>
          )}
        </div>
      </div>

    </div>
  );
}