import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { MessageSquare, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorReviewsPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor");
  const reviews = await prisma.productReview.findMany({
    where: { product: { vendorId: vendor.id } },
    include: { product: true, user: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-[#f97316]" /> Product Reviews
        </h1>
        <p className="text-slate-500 mt-1">Public feedback on your products.</p>
      </div>
      {reviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
          <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900">No reviews yet</h2>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r: any) => (
            <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-bold text-slate-900">{r.product.name}</p>
                  <p className="text-xs text-slate-500">By {r.user.name || "Anonymous"} on {new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-1 text-orange-500">
                  <Star className="h-4 w-4 fill-orange-500" />
                  <span className="font-bold">{r.rating}.0</span>
                </div>
              </div>
              <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{r.comment || "No written feedback."}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
