"use client";

import { useActionState, useState } from "react";
import { updateVendorFulfillment } from "@/app/actions/vendor-settings";

const NIGERIAN_STATES = ["Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"];

export function FulfillmentForm({ initialData }: { initialData: any }) {
  const [state, formAction, isPending] = useActionState(updateVendorFulfillment, null);
  
  const [isOpen, setIsOpen] = useState(false);
  const [selectedState, setSelectedState] = useState(initialData?.dispatchState || "");

  return (
    <form action={formAction} className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      {state?.error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{state.error}</div>}
      {state?.success && <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg">{state.message}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Dispatch Address *</label>
          <input type="text" name="dispatchAddress" defaultValue={initialData?.dispatchAddress || ""} required className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent" placeholder="e.g. 12 Allen Avenue" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">City *</label>
          <input type="text" name="dispatchCity" defaultValue={initialData?.dispatchCity || ""} required className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent" placeholder="e.g. Ikeja" />
        </div>
        
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">State *</label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-left flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent"
            >
              <span className={selectedState ? "text-slate-900" : "text-slate-400"}>
                {selectedState || "Select State"}
              </span>
              <svg className={`fill-current h-4 w-4 text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </button>
            
            <input type="hidden" name="dispatchState" value={selectedState} />

            {isOpen && (
              <ul className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                {NIGERIAN_STATES.map((s) => (
                  <li 
                    key={s} 
                    onClick={() => { setSelectedState(s); setIsOpen(false); }}
                    className="px-4 py-2 cursor-pointer hover:bg-slate-50 text-slate-700 text-sm"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Contact Phone *</label>
          <input type="tel" name="dispatchPhone" defaultValue={initialData?.dispatchPhone || ""} required className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent" placeholder="e.g. 08012345678" />
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-3">Available Fulfillment Methods *</label>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" name="fulfillmentMethods" value="COURIER" defaultChecked={initialData?.fulfillmentMethods?.includes("COURIER")} className="w-4 h-4 rounded border-slate-300 text-[#f97316] focus:ring-[#f97316]" />
            Third-party Courier (e.g. GIG, DHL)
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" name="fulfillmentMethods" value="COURIER_EXPRESS" defaultChecked={initialData?.fulfillmentMethods?.includes("COURIER_EXPRESS")} className="w-4 h-4 rounded border-slate-300 text-[#f97316] focus:ring-[#f97316]" />
            Courier Express (Next Day Delivery)
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" name="fulfillmentMethods" value="ISOURCE_LOGISTICS" defaultChecked={initialData?.fulfillmentMethods?.includes("ISOURCE_LOGISTICS")} className="w-4 h-4 rounded border-slate-300 text-[#f97316] focus:ring-[#f97316]" />
            Isource Logistics Pickup
          </label>
        </div>
      </div>

      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
        <label className="flex items-center gap-3 text-sm font-bold text-slate-800 mb-3 cursor-pointer">
          <input type="checkbox" name="offersPickup" defaultChecked={initialData?.offersPickup} className="w-4 h-4 rounded border-slate-300 text-[#f97316] focus:ring-[#f97316]" />
          Allow Customers to Self-Pickup from this Address
        </label>
        <input type="text" name="pickupInstructions" defaultValue={initialData?.pickupInstructions || ""} placeholder="Pickup instructions (e.g., Call when you arrive)" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent" />
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1">Delivery Notes (Optional)</label>
        <textarea name="deliveryNotes" defaultValue={initialData?.deliveryNotes || ""} rows={2} className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent" placeholder="Any special delivery instructions for couriers..." />
      </div>

      <button type="submit" disabled={isPending} className="bg-[#f97316] text-white px-6 py-2.5 rounded-lg font-bold hover:bg-orange-600 transition-colors disabled:opacity-50 shadow-sm">
        {isPending ? "Saving..." : "Save Fulfillment Settings"}
      </button>
    </form>
  );
}