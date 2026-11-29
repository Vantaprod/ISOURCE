import { prisma } from "@/lib/prisma";
import { formatNairaShort } from "@/lib/format";
import { MapPin, Navigation, Package, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default async function RiderDashboardPage() {
  // Fetch open delivery requests that are up for bidding
  const openRequests = await prisma.deliveryRequest.findMany({
    where: { status: "BIDDING" },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
              <Navigation className="h-8 w-8 text-[#f97316]" />
              Rider Bidding Hub
            </h1>
            <p className="text-slate-400 mt-1">Find delivery jobs near you and place your bid.</p>
          </div>
          <div className="bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
            <span className="text-sm text-slate-400 font-medium">Open Requests: </span>
            <span className="text-lg font-bold text-[#f97316]">{openRequests.length}</span>
          </div>
        </div>

        {openRequests.length === 0 ? (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-16 text-center">
            <CheckCircle2 className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white">No open deliveries</h3>
            <p className="text-slate-400 mt-2">Check back later. New orders are coming in soon.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {openRequests.map((req) => (
              <div key={req.id} className="bg-slate-800 rounded-2xl border border-slate-700 p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[#f97316]/50 transition-colors">
                
                <div className="flex-1 space-y-4 w-full">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-emerald-500 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Pickup</p>
                      <p className="text-sm font-medium text-white">{req.pickupAddress}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-red-500 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Dropoff</p>
                      <p className="text-sm font-medium text-white">{req.dropoffAddress}</p>
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-auto flex flex-col md:items-end gap-3 bg-slate-900/50 p-4 rounded-xl">
                  <div className="text-center md:text-right">
                    <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Customer's Price Range</p>
                    <p className="text-lg font-extrabold text-white">
                      {formatNairaShort(BigInt(req.minFeeKobo))} - {formatNairaShort(BigInt(req.maxFeeKobo))}
                    </p>
                  </div>
                  <button className="w-full md:w-auto px-6 py-2 bg-[#f97316] hover:bg-orange-600 text-white text-sm font-bold rounded-lg transition-colors">
                    Place Bid
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}