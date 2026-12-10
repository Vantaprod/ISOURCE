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
    const bundleImage = formData.get("bundleImage") as File;
    const helpImage = formData.get("helpImage") as File;
    const accountBannerImage = formData.get("accountBannerImage") as File;
    
    const accountBannerTitle = formData.get("accountBannerTitle") as string;
    const accountBannerSubtitle = formData.get("accountBannerSubtitle") as string;
    const accountBannerLink = formData.get("accountBannerLink") as string;

    let bundleUrl, helpUrl, accountBannerUrl;

    if (bundleImage && bundleImage.size > 0) bundleUrl = await uploadToCloudinary(bundleImage, "isource/homepage");
    if (helpImage && helpImage.size > 0) helpUrl = await uploadToCloudinary(helpImage, "isource/homepage");
    if (accountBannerImage && accountBannerImage.size > 0) accountBannerUrl = await uploadToCloudinary(accountBannerImage, "isource/account");

    const currentSettings = await prisma.siteSetting.findFirst() || { id: "default" };
    
    await prisma.siteSetting.upsert({
      where: { id: currentSettings.id },
      update: {
        ...(bundleUrl && { bundleImageUrl: bundleUrl }),
        ...(helpUrl && { helpImageUrl: helpUrl }),
        ...(accountBannerUrl && { accountBannerImageUrl: accountBannerUrl }),
        accountBannerTitle,
        accountBannerSubtitle,
        accountBannerLink,
      },
      create: {
        id: "default",
        data: {},
        ...(bundleUrl && { bundleImageUrl: bundleUrl }),
        ...(helpUrl && { helpImageUrl: helpUrl }),
        ...(accountBannerUrl && { accountBannerImageUrl: accountBannerUrl }),
        accountBannerTitle,
        accountBannerSubtitle,
        accountBannerLink,
      }
    });

    revalidatePath("/");
    revalidatePath("/account");
    revalidatePath("/admin/media-page");
    
    return { success: true, message: "Media assets updated successfully!" };

  } catch (error: any) {
    console.error(error);
    return { error: error.message || "Failed to upload images." };
  }
}