"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateSiteSettings(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const data = {
    heroImageUrl: (formData.get("heroImageUrl") as string) || null,
    bundleImageUrl: (formData.get("bundleImageUrl") as string) || null,
    helpImageUrl: (formData.get("helpImageUrl") as string) || null,
    accountBannerTitle: (formData.get("accountBannerTitle") as string) || null,
    accountBannerSubtitle: (formData.get("accountBannerSubtitle") as string) || null,
    accountBannerImageUrl: (formData.get("accountBannerImageUrl") as string) || null,
    accountBannerLink: (formData.get("accountBannerLink") as string) || null,
  };

  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    update: data,
    create: {
      id: "singleton",
      data: {},
      ...data,
    },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/");
  redirect("/admin/settings?saved=1");
}