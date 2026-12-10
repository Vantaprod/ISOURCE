import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { FulfillmentForm } from "./FulfillmentForm";

export const dynamic = "force-dynamic";

export default async function FulfillmentSettingsPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.userId },
  });

  if (!vendor) redirect("/vendor");

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Fulfillment Settings</h1>
        <p className="text-slate-500 mt-1">Configure how and where your orders are dispatched.</p>
      </div>

      <FulfillmentForm initialData={vendor} />
    </div>
  );
}