"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";

export async function updateMediaPageImages(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return { error: "Unauthorized" };
  }

  try {
    const heroImage = formData.get("heroImage") as File;
    const bundleImage = formData.get("bundleImage") as File;
    const helpImage = formData.get("helpImage") as File;

    let heroUrl, bundleUrl, helpUrl;

    if (heroImage && heroImage.size > 0) heroUrl = await uploadToCloudinary(heroImage, "isource/homepage");
    if (bundleImage && bundleImage.size > 0) bundleUrl = await uploadToCloudinary(bundleImage, "isource/homepage");
    if (helpImage && helpImage.size > 0) helpUrl = await uploadToCloudinary(helpImage, "isource/homepage");

    const currentSettings = await prisma.siteSetting.findFirst() || { id: "default" };
    
    await prisma.siteSetting.upsert({
      where: { id: currentSettings.id },
      update: {
        ...(heroUrl && { heroImageUrl: heroUrl }),
        ...(bundleUrl && { bundleImageUrl: bundleUrl }),
        ...(helpUrl && { helpImageUrl: helpUrl }),
      },
      create: {
        id: "default", data: {},
        heroImageUrl: heroUrl,
        bundleImageUrl: bundleUrl,
        helpImageUrl: helpUrl,
      }
    });

    revalidatePath("/");
    revalidatePath("/admin/media-page");
    return { success: true, message: "Images updated successfully!" };

  } catch (error: any) {
    return { error: error.message || "Failed to upload images." };
  }
}