"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, MapPin, Star, Package, Users, Heart } from "lucide-react";

export default function FollowingList({ initialVendors }: { initialVendors: any[] }) {
  const [search, setSearch] = useState("");

  const filteredVendors = initialVendors.filter(v => 
    v.storeName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search your followed stores..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-11 pl-10 pr-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#f97316]"
        />
      </div>

      {filteredVendors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Heart className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900">No stores found</h3>
          <p className="text-slate-500 mt-1">
            {initialVendors.length === 0 ? "You haven't followed any stores yet." : "No stores match your search."}
          </p>
          <Link href="/" className="mt-6 inline-block px-6 py-2 bg-[#f97316] text-white rounded-lg font-medium hover:bg-orange-600">
            Discover Stores
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVendors.map((vendor) => (
            <Link 
              key={vendor.id} 
              href={`/store/${vendor.slug}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-all group"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                  <Image src={vendor.logoUrl || "/images/placeholder.svg"} alt={vendor.storeName} width={56} height={56} className="object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg line-clamp-1 group-hover:text-[#f97316] transition-colors">{vendor.storeName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" /> {vendor.city || "Nigeria"}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-slate-600 font-medium pt-4 border-t border-slate-100">
                <span className="flex items-center gap-1"><Package className="h-4 w-4" /> {vendor._count.products} Products</span>
                <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {vendor._count.storeFollowers} Followers</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}