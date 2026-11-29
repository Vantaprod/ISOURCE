import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ChevronRight, Grid } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AllCategoriesPage() {
  // Fetch only top-level categories (where parentId is null)
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { name: "asc" },
    include: {
      children: true
    }
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      
      {/* Header Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#f97316]/10 text-[#f97316] rounded-xl flex items-center justify-center">
              <Grid className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">All Categories</h1>
          </div>
          <p className="text-slate-500 max-w-2xl">
            Explore our full range of departments. Find exactly what you're looking for across electronics, fashion, home essentials, and more.
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <Link 
              key={category.id}
              href={`/category/${category.slug}`}
              className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-[#f97316]/30 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900 group-hover:text-[#f97316] transition-colors">
                  {category.name}
                </h2>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-[#f97316]/10 transition-colors">
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-[#f97316]" />
                </div>
              </div>
              
              {/* Show subcategories if they exist */}
              {category.children.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-4">
                  {category.children.slice(0, 4).map((child) => (
                    <span key={child.id} className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-md">
                      {child.name}
                    </span>
                  ))}
                  {category.children.length > 4 && (
                    <span className="px-2.5 py-1 bg-slate-50 text-slate-500 text-xs font-medium rounded-md">
                      +{category.children.length - 4} more
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-400 mt-4">Browse products in {category.name}</p>
              )}
            </Link>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-20">
            <h3 className="text-xl font-bold text-slate-900">No categories available</h3>
            <p className="text-slate-500 mt-2">Please check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}