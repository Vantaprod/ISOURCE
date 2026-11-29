import { prisma } from "@/lib/prisma";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShoppingCart, Star, CheckCircle2, XCircle, ShieldAlert, ShieldCheck } from "lucide-react";
import { moderateReview } from "@/app/actions/reviews";
import { analyzeSentiment } from "@/lib/sentiment";

export default async function ProductInsightsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  const product = await prisma.product.findUnique({
    where: { id: resolvedParams.id },
    include: { images: true, vendor: true }
  });

  if (!product) notFound();

  const salesCount = await prisma.orderItem.count({ where: { productId: product.id } });
  
  const reviews = await prisma.productReview.findMany({
    where: { productId: product.id },
    include: { user: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <Link href="/admin/moderation" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Moderation
      </Link>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-1/3 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="aspect-square relative rounded-xl overflow-hidden bg-slate-100 mb-6">
              {product.images[0] && <Image src={product.images[0].url} alt={product.name} fill className="object-cover" />}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="text-sm text-slate-500 mt-2">{product.shortDescription}</p>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Price</span>
              <span className="text-xl font-bold text-[#f97316]">{formatNairaShort(product.priceKobo)}</span>
            </div>
          </div>
        </div>

        <div className="w-full md:w-2/3 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900">Product Performance</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 mb-2"><ShoppingCart className="h-4 w-4" /> Total Sales</div>
              <p className="text-2xl font-bold text-slate-900">{salesCount}</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-600 mb-2"><Star className="h-4 w-4" /> Total Reviews</div>
              <p className="text-2xl font-bold text-emerald-700">{reviews.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Customer Feedback Moderation</h3>
              <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-medium flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" /> AI Auto-Filtering Active
              </span>
            </div>
            
            {reviews.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No reviews yet for this product.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => {
                  const sentiment = analyzeSentiment(review.comment);
                  
                  return (
                    <div key={review.id} className={`p-4 rounded-xl border ${review.isPublished ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-1 text-[#f97316]">
                              {[...Array(5)].map((_, i) => <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-current' : 'text-slate-300'}`} />)}
                            </div>
                            
                            {/* Sentiment Badges */}
                            {sentiment.label === "Positive" && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">POSITIVE</span>}
                            {sentiment.label === "Negative" && <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded flex items-center gap-1"><ShieldAlert className="h-3 w-3"/> FLAGGED</span>}
                            {sentiment.isSpam && <span className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded">SPAM</span>}
                          </div>
                          
                          <p className="text-sm text-slate-700 mt-1">{review.comment}</p>
                          <p className="text-xs text-slate-500 mt-2">By {review.user.name || "User"}</p>
                        </div>
                        
                        <div className="flex gap-2 ml-4">
                          {!review.isPublished ? (
                            <form action={async () => {
                              "use server";
                              await moderateReview(review.id, true, product.id);
                            }}>
                              <button type="submit" className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors" title="Approve">
                                <CheckCircle2 className="h-5 w-5" />
                              </button>
                            </form>
                          ) : (
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-md h-fit">Published</span>
                          )}
                          
                          <form action={async () => {
                            "use server";
                            await moderateReview(review.id, false, product.id);
                          }}>
                            <button type="submit" className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors" title="Hide">
                              <XCircle className="h-5 w-5" />
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}