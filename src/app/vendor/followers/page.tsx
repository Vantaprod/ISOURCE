import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorFollowersPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor");
  const followers = await prisma.storeFollower.findMany({
    where: { vendorId: vendor.id },
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-[#f97316]" /> Followers
        </h1>
        <p className="text-slate-500 mt-1">Customers following your store.</p>
      </div>
      {followers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
          <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900">No followers yet</h2>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4 text-right">Followed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {followers.map((f: any) => (
                <tr key={f.id}>
                  <td className="px-6 py-4 font-bold text-slate-900">{f.user.name || "Anonymous"}</td>
                  <td className="px-6 py-4 text-slate-500">{f.user.email}</td>
                  <td className="px-6 py-4 text-right text-slate-500">{new Date(f.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
