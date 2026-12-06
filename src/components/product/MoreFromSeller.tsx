import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { Package, ChevronRight } from "lucide-react";
import { formatNairaShort } from "@/lib/format";

export async function MoreFromSeller({ vendorId, currentProductId }: { vendorId: string, currentProductId: string }) {
  const products = await prisma.product.findMany({
    where: {
      vendorId,
      approvalStatus: "APPROVED",
      NOT: { id: currentProductId }
    },
    include: { images: { take: 1 }, vendor: true },
    take: 4,
    orderBy: { createdAt: "desc" }
  });

  if (products.length === 0) return null;

  return (
    <div className="mt-12 pt-8 border-t border-slate-200">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">More from this Seller</h2>
          <p className="text-sm text-slate-500 mt-1">Explore more products from {products[0].vendor.storeName}</p>
        </div>
        <Link 
          href={`/store/${products[0].vendor.slug}`}
          className="text-sm font-bold text-[#f97316] hover:underline flex items-center gap-1 whitespace-nowrap"
        >
          Visit Store <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((p) => (
          <Link 
            key={p.id} 
            href={`/product/${p.slug}`}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow group"
          >
            <div className="relative aspect-square bg-slate-100">
              {p.images[0] ? (
                <Image 
                  src={(p.images[0] as any)?.url || p.images[0]} 
                  alt={p.name} 
                  fill 
                  className="object-cover group-hover:scale-105 transition-transform" 
                />
              ) : (
                <div className="flex items-center justify-center h-full text-slate-300"><Package /></div>
              )}
            </div>
            <div className="p-3">
              <h3 className="text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-[#f97316] transition-colors">{p.name}</h3>
              <p className="text-base font-extrabold text-slate-900 mt-1">{formatNairaShort(BigInt(p.priceKobo))}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}