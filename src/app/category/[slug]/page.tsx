import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product/ProductCard";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageOpen } from "lucide-react";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  // 1. Fetch the category
  const category = await prisma.category.findUnique({
    where: { slug: resolvedParams.slug },
    include: { parent: true }
  });

  if (!category) notFound();

  // 2. Fetch subcategories (if any)
  const subcategories = await prisma.category.findMany({
    where: { parentId: category.id }
  });

  // 3. Fetch approved products for this category
  // (In a real app, you might also fetch products from subcategories)
  const products = await prisma.product.findMany({
    where: {
      categoryId: category.id,
      approvalStatus: "APPROVED",
    },
    include: {
      images: true,
      vendor: true,
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      
      {/* Category Header Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <Link href="/" className="hover:text-[#f97316]">Home</Link>
            <ChevronRight className="h-4 w-4" />
            {category.parent && (
              <>
                <Link href={`/category/${category.parent.slug}`} className="hover:text-[#f97316]">
                  {category.parent.name}
                </Link>
                <ChevronRight className="h-4 w-4" />
              </>
            )}
            <span className="font-semibold text-slate-900">{category.name}</span>
          </nav>

          <h1 className="text-3xl font-extrabold text-slate-900">{category.name}</h1>
          <p className="text-slate-500 mt-2">Browse the best {category.name.toLowerCase()} on Isource.</p>

          {/* Subcategory Pills */}
          {subcategories.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-6">
              {subcategories.map(sub => (
                <Link 
                  key={sub.id} 
                  href={`/category/${sub.slug}`}
                  className="px-4 py-2 bg-slate-100 hover:bg-[#f97316]/10 hover:text-[#f97316] text-slate-700 text-sm font-medium rounded-full transition-colors border border-slate-200"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <PackageOpen className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">No products found</h3>
            <p className="text-slate-500 mt-2 max-w-md mx-auto">
              There are currently no approved products in this category. Check back later or explore other categories.
            </p>
            <Link 
              href="/"
              className="inline-block mt-6 px-6 py-2.5 bg-[#f97316] text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors"
            >
              Back to Homepage
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product as any} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}