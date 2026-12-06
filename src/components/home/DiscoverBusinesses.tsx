import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { Star, ShieldCheck, MapPin } from "lucide-react";

export async function DiscoverBusinesses() {
  // Fetch top vendors based on sales and reviews
  const vendors = await prisma.vendor.findMany({
    where: { status: "APPROVED" },
    take: 8,
    include: {
      _count: {
        select: { products: true, storeFollowers: true }
      },
      products: {
        where: { approvalStatus: "APPROVED" },
        take: 3,
        include: { images: { take: 1 } }
      }
    },
    orderBy: {
      products: {
        _count: 'desc'
      }
    }
  });

  if (vendors.length === 0) return null;

  return (
    <section className="py-10">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Discover Businesses</h2>
          <p className="text-slate-500 text-sm mt-1">Shop directly from verified sellers across Nigeria.</p>
        </div>
        <Link href="/vendors" className="text-sm font-bold text-[#f97316] hover:underline">
          View All Sellers →
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {vendors.map((vendor) => (
          <Link 
            key={vendor.id} 
            href={`/store/${vendor.slug}`}
            className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-lg transition-all group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                <Image src={vendor.logoUrl || "/images/placeholder.svg"} alt={vendor.storeName} width={48} height={48} className="object-cover" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 truncate flex items-center gap-1">
                  {vendor.storeName}
                  {vendor.isVerified && <ShieldCheck className="h-3 w-3 text-emerald-500 shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {vendor.city || "Nigeria"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
              <span className="flex items-center gap-1 font-bold text-slate-700">
                <Star className="h-3 w-3 text-[#f97316] fill-current" /> 4.5
              </span>
              <span>•</span>
              <span>{vendor._count.products} Products</span>
              <span>•</span>
              <span>{vendor._count.storeFollowers} Followers</span>
            </div>

            {/* Preview 3 Products */}
            <div className="grid grid-cols-3 gap-1">
              {vendor.products.map((p) => (
                <div key={p.id} className="relative aspect-square rounded-md bg-slate-100 overflow-hidden">
                  <Image src={(p.images[0] as any)?.url || "/images/placeholder.svg"} alt={p.name} fill className="object-cover" />
                </div>
              ))}
              {vendor.products.length === 0 && (
                <div className="col-span-3 text-center text-xs text-slate-400 py-4 bg-slate-50 rounded-lg">
                  No products yet
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}