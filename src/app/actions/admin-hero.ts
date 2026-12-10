"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";

export async function uploadHeroSlide(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return { error: "Unauthorized" };
  }

  try {
    const image = formData.get("image") as File;
    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const link = formData.get("link") as string;

    if (!image || image.size === 0) return { error: "Image is required" };

    const imageUrl = await uploadToCloudinary(image, "isource/hero");

    await prisma.heroBanner.create({
      data: {
        imageUrl,
        title,
        subtitle,
        link,
        isActive: true,
        position: 0, // You can adjust sorting later
      }
    });

    revalidatePath("/");
    revalidatePath("/admin/media-page");
    return { success: true, message: "Slide added!" };
  } catch (error: any) {
    return { error: error.message || "Failed to upload slide." };
  }
}

export async function deleteHeroSlide(id: string) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return { error: "Unauthorized" };
  }

  try {
    await prisma.heroBanner.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/admin/media-page");
    return { success: true };
  } catch (error: any) {
    return { error: "Failed to delete slide." };
  }
}