"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function approveBrand(id: string) {
  try {
    await prisma.brand.update({
      where: { id },
      data: { status: "APPROVED" }
    });
    revalidatePath("/admin/brands");
    revalidatePath("/vendor/brands");
    revalidatePath("/vendor/products/new");
    return { success: true };
  } catch (error) {
    return { error: "Failed to approve brand" };
  }
}

export async function rejectBrand(id: string) {
  try {
    await prisma.brand.update({
      where: { id },
      data: { status: "REJECTED" }
    });
    revalidatePath("/admin/brands");
    revalidatePath("/vendor/brands");
    return { success: true };
  } catch (error) {
    return { error: "Failed to reject brand" };
  }
}