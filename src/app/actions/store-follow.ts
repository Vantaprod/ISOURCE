"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function toggleFollowStore(vendorId: string) {
  try {
    const session = await getSession();
    if (!session?.userId) return { error: "Please log in to follow stores." };

    // Using the EXISTING StoreFollower model
    const existing = await prisma.storeFollower.findUnique({
      where: { userId_vendorId: { userId: session.userId, vendorId } }
    });

    if (existing) {
      await prisma.storeFollower.delete({ where: { id: existing.id } });
    } else {
      await prisma.storeFollower.create({ data: { userId: session.userId, vendorId } });
    }

    revalidatePath(`/vendor/store`);
    return { success: true, isFollowing: !existing };
  } catch (error: any) {
    console.error("Follow error:", error);
    return { error: error.message || "Failed to toggle follow." };
  }
}
export async function isFollowingStore(vendorId: string) {
  try {
    const session = await getSession();
    if (!session?.userId) return false;
    const follow = await prisma.storeFollower.findUnique({
      where: { userId_vendorId: { userId: session.userId, vendorId } }
    });
    return !!follow;
  } catch (error) {
    return false;
  }
}