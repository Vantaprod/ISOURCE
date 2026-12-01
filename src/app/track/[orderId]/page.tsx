import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Navigation, Phone, MessageSquare, CheckCircle2, Bike, Clock } from "lucide-react";
import { formatNairaShort } from "@/lib/format";

export default async function TrackOrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const resolvedParams = await params;
  
  // 1. Fetch the actual delivery request from the database
  const delivery = await prisma.deliveryRequest.findFirst({
    where: { 
      OR: [
        { orderId: resolvedParams.orderId },
        { orderId: (await prisma.order.findUnique({ where: { orderNumber: resolvedParams.orderId } }))?.id || "" }
      ]
    }
  });

  if (!delivery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">Order Not Found</h1>
          <p className="text-slate-500 mt-2">We couldn't find a delivery request for this order ID.</p>
          <Link href="/" className="text-[#f97316] font-bold mt-4 inline-block hover:underline">Return to Homepage</Link>
        </div>
      </div>
    );
  }

  // Determine status logic
  const isBidding = delivery.status === "BIDDING";
  const isAccepted = delivery.status === "ACCEPTED";
  const isPickedUp = delivery.status === "PICKED_UP";
  const isDelivered = delivery.status === "DELIVERED";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* LEFT SIDE - MAP INTERFACE */}
      <div className="w-full md:w-2/3 h-[50vh] md:h-screen bg-slate-200 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')" }}></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <Navigation className={`h-16 w-16 ${isDelivered ? 'text-emerald-500' : 'text-[#f97316]'} animate-bounce mb-4`} />
          <h2 className="text-2xl font-bold text-slate-700">Live Map Tracking</h2>
          <p className="text-slate-500 mt-2 text-sm text-center max-w-xs">
            {isBidding ? "Waiting for a rider to accept your request..." : 
             isDelivered ? "Package Delivered successfully." : 
             "The rider is currently on the way to your location."}
          </p>
        </div>

        {/* Map Pins mapped from real DB data */}
        <div className="absolute top-1/4 left-1/4 z-10 flex flex-col items-center">
          <MapPin className="h-8 w-8 text-emerald-500 drop-shadow-md" />
          <span className="bg-white px-2 py-1 rounded shadow text-xs font-bold mt-1 max-w-[150px] truncate">{delivery.pickupAddress}</span>
        </div>
        
        <div className="absolute bottom-1/4 right-1/4 z-10 flex flex-col items-center">
          <MapPin className="h-8 w-8 text-red-500 drop-shadow-md" />
          <span className="bg-white px-2 py-1 rounded shadow text-xs font-bold mt-1 max-w-[150px] truncate">{delivery.dropoffAddress}</span>
        </div>
      </div>

      {/* RIGHT SIDE - TRACKING DETAILS */}
      <div className="w-full md:w-1/3 bg-white md:h-screen overflow-y-auto p-6 md:p-8 shadow-xl z-20">
        
        <div className="mb-8">
          <Link href="/account/orders" className="text-sm text-[#f97316] font-semibold hover:underline mb-4 inline-block">
            ← Back to Orders
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">Track Order</h1>
          <p className="text-slate-500 text-sm mt-1">Order #{resolvedParams.orderId}</p>
        </div>

        {/* Rider Card - Only shows if a rider is assigned */}
        {delivery.riderId ? (
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-slate-300 rounded-full flex items-center justify-center">
                <Bike className="h-6 w-6 text-slate-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Assigned Rider</h3>
                <p className="text-xs text-slate-500">ID: {delivery.riderId.slice(0, 8)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                <Phone className="h-4 w-4" /> Call
              </button>
              <button className="flex-1 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                <MessageSquare className="h-4 w-4" /> Message
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 mb-8 flex items-center gap-3">
            <Clock className="h-6 w-6 text-amber-500" />
            <p className="text-sm text-amber-700 font-medium">Looking for a nearby rider to accept your bid...</p>
          </div>
        )}

        {/* Dynamic Status Timeline */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Delivery Status</h3>
          
          <div className="relative border-l-2 border-slate-200 ml-3 space-y-8">
            
            {/* Step 1: Order Placed */}
            <div className="relative pl-6">
              <div className="absolute -left-[9px] top-1 bg-emerald-500 rounded-full p-1">
                <CheckCircle2 className="h-3 w-3 text-white" />
              </div>
              <p className="text-sm font-bold text-slate-900">Order & Delivery Request Created</p>
              <p className="text-xs text-slate-500 mt-0.5">{new Date(delivery.createdAt).toLocaleString()}</p>
              <p className="text-xs text-slate-500 mt-1">Agreed Fee: {delivery.agreedFeeKobo ? formatNairaShort(BigInt(delivery.agreedFeeKobo)) : `Range: ${formatNairaShort(BigInt(delivery.minFeeKobo))} - ${formatNairaShort(BigInt(delivery.maxFeeKobo))}`}</p>
            </div>

            {/* Step 2: Rider Assigned */}
            <div className={`relative pl-6 ${!delivery.riderId ? 'opacity-40' : ''}`}>
              <div className={`absolute -left-[9px] top-1 rounded-full p-1 ${delivery.riderId ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                {delivery.riderId ? <CheckCircle2 className="h-3 w-3 text-white" /> : <Clock className="h-3 w-3 text-white" />}
              </div>
              <p className="text-sm font-bold text-slate-900">Rider Assigned</p>
              <p className="text-xs text-slate-500 mt-0.5">{delivery.riderId ? "A rider has accepted your bid." : "Waiting for bids..."}</p>
            </div>

            {/* Step 3: On the Way */}
            <div className={`relative pl-6 ${!isPickedUp && !isDelivered ? 'opacity-40' : ''}`}>
              <div className={`absolute -left-[9px] top-1 rounded-full p-1 ${isPickedUp || isDelivered ? 'bg-emerald-500' : isAccepted ? 'bg-[#f97316] animate-pulse' : 'bg-slate-300'}`}>
                {isPickedUp || isDelivered ? <CheckCircle2 className="h-3 w-3 text-white" /> : <Clock className="h-3 w-3 text-white" />}
              </div>
              <p className={`text-sm font-bold ${isAccepted && !isPickedUp ? 'text-[#f97316]' : 'text-slate-900'}`}>On the Way</p>
              <p className="text-xs text-slate-500 mt-0.5">Rider is picking up your item.</p>
            </div>

            {/* Step 4: Delivered */}
            <div className={`relative pl-6 ${!isDelivered ? 'opacity-40' : ''}`}>
              <div className={`absolute -left-[9px] top-1 rounded-full p-1 ${isDelivered ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                <MapPin className="h-3 w-3 text-white" />
              </div>
              <p className="text-sm font-bold text-slate-900">Delivered</p>
              <p className="text-xs text-slate-500 mt-0.5">{isDelivered ? "Package delivered successfully." : "Awaiting delivery confirmation."}</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}