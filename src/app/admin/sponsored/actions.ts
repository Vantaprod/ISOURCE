"use server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { revalidatePath } from "next/cache";

export async function createSponsoredCampaign(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const productId = formData.get("productId") as string;
  const startDate = new Date(formData.get("startDate") as string);
  const endDate = new Date(formData.get("endDate") as string);
  const budgetKobo = Number(formData.get("budgetNaira") || 0) * 100;
  const costPerClickKobo = Number(formData.get("costPerClickNaira") || 0) * 100;
  const priority = Number(formData.get("priority") || 0);

  const c = await prisma.sponsoredCampaign.create({
    data: { productId, budgetKobo, costPerClickKobo, startDate, endDate, priority, isActive: true },
  });
  await logAudit({ action: "SPONSORED_CAMPAIGN_CREATED", entityType: "SponsoredCampaign", entityId: c.id });
  revalidatePath("/admin/sponsored");
}

export async function toggleSponsored(id: string, isActive: boolean) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");
  await prisma.sponsoredCampaign.update({ where: { id }, data: { isActive } });
  await logAudit({ action: "SPONSORED_CAMPAIGN_TOGGLED", entityType: "SponsoredCampaign", entityId: id });
  revalidatePath("/admin/sponsored");
}

export async function deleteSponsored(id: string) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");
  await prisma.sponsoredCampaign.delete({ where: { id } });
  await logAudit({ action: "SPONSORED_CAMPAIGN_DELETED", entityType: "SponsoredCampaign", entityId: id });
  revalidatePath("/admin/sponsored");
}