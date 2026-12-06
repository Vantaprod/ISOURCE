import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import FollowingList from "./FollowingList";

export default async function FollowingPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const follows = await prisma.storeFollower.findMany({
    where: { userId: session.userId },
    include: {
      vendor: {
        include: {
          _count: { select: { products: true, storeFollowers: true } }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  const followedVendors = follows.map(f => f.vendor);

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Stores You Follow</h1>
        <p className="text-slate-500 mt-1">Keep up with your favourite businesses on Isource.</p>
      </div>

      <FollowingList initialVendors={followedVendors as any} />
    </div>
  );
}