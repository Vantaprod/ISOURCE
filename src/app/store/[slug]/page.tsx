import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Star, ShieldCheck, MapPin, Package, Users } from "lucide-react";
import { formatNairaShort } from "@/lib/format";
import { FollowButton } from "@/components/store/FollowButton";

export default async function VendorStorefrontPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const selectedCategory = resolvedSearch.category || "All";

  const session = await getSession();

  const vendor = await prisma.vendor.findUnique({
    where: { slug: resolvedParams.slug },
    include: {
      _count: { select: { products: true, storeFollowers: true } },
      products: {
        where: { approvalStatus: "APPROVED" },
        include: { images: { take: 1 }, category: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!vendor) notFound();

  let isFollowing = false;
  if (session?.userId) {
    try {
      const follow = await prisma.storeFollower.findUnique({
        where: {
          userId_vendorId: { userId: session.userId, vendorId: vendor.id },
        },
      });
      isFollowing = !!follow;
    } catch {
      isFollowing = false;
    }
  }

  const reviews = await prisma.productReview.findMany({
    where: { product: { vendorId: vendor.id } },
    select: { rating: true },
  });

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "N/A";

  const allCategories = Array.from(
    new Set(vendor.products.map((p) => p.category?.name).filter(Boolean))
  ) as string[];

  const filteredProducts =
    selectedCategory === "All"
      ? vendor.products
      : vendor.products.filter((p) => p.category?.name === selectedCategory);

  const storeName = vendor.name || "Unnamed Store";
  const approvedProductCount = vendor.products.length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="h-40 md:h-56 bg-slate-900 relative">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border-4 border-white bg-slate-100 shadow-md overflow-hidden shrink-0 -mt-16 md:-mt-20 relative">
              <Image
                src={vendor.logoUrl || "/images/placeholder.svg"}
                alt={storeName}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                  {storeName}
                </h1>
                {vendor.status === "APPROVED" && (
                  <ShieldCheck className="h-6 w-6 text-emerald-500" />
                )}
              </div>

              <p className="text-slate-500 mt-1 max-w-2xl">
                {vendor.description || "No description provided."}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-600 font-medium">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {vendor.location || "Nigeria"}
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-[#f97316] fill-current" /> {avgRating} Rating
                </span>
                <span className="flex items-center gap-1">
                  <Package className="h-4 w-4" /> {approvedProductCount} Products
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" /> {vendor._count.storeFollowers} Followers
                </span>
              </div>
            </div>

            <div className="flex gap-3 w-full md:w-auto mt-4 md:mt-0">
              <FollowButton vendorId={vendor.id} initialIsFollowing={isFollowing} />
            </div>
          </div>
        </div>

        {allCategories.length > 0 && (
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 overflow-x-auto">
            <span className="text-sm font-bold text-slate-700 whitespace-nowrap">
              Shop by Category:
            </span>

            <Link
              href={`/store/${vendor.slug}`}
              className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                selectedCategory === "All"
                  ? "bg-[#f97316] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-[#f97316]/10 hover:text-[#f97316]"
              }`}
            >
              All
            </Link>

            {allCategories.map((cat) => (
              <Link
                key={cat}
                href={`/store/${vendor.slug}?category=${encodeURIComponent(cat)}`}
                className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#f97316] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-[#f97316]/10 hover:text-[#f97316]"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            {selectedCategory === "All" ? "All Products" : selectedCategory}
            <span className="text-sm font-normal text-slate-500">
              ({filteredProducts.length})
            </span>
          </h2>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
              No products found in this store.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow group"
                >
                  <div className="relative aspect-square bg-slate-100">
                    {product.images[0]?.url ? (
                      <Image
                        src={product.images[0].url}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-300">
                        <Package />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#f97316] font-bold mb-1">
                      {product.category?.name || "Uncategorized"}
                    </p>
                    <h3 className="font-bold text-slate-900 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-lg font-extrabold text-slate-900 mt-2">
                      {formatNairaShort(BigInt(product.priceKobo))}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}