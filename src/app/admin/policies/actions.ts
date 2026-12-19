"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { POLICY_DEFAULTS, POLICY_ROUTES, POLICY_SLUGS, type PolicySlug } from "@/lib/policies-shared";

export async function savePolicy(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return { error: "Unauthorized" };

  const slug = formData.get("slug") as PolicySlug;
  if (!slug || !POLICY_SLUGS.includes(slug)) return { error: "Invalid policy slug" };

  const title = (formData.get("title") as string | null)?.trim() || POLICY_DEFAULTS[slug].title;
  const content = (formData.get("content") as string | null)?.trim() || "";

  if (!content) return { error: "Content cannot be empty." };

  try {
    const existing = await prisma.siteSetting.findUnique({ where: { id: "singleton" }, select: { data: true } });
    const existingData = existing?.data && typeof existing.data === "object" ? (existing.data as Record<string, any>) : {};
    const policies = { ...(existingData.policies || {}) };
    policies[slug] = { title, content, updatedAt: new Date().toISOString() };
    const mergedData = { ...existingData, policies };

    await prisma.siteSetting.upsert({
      where: { id: "singleton" },
      update: { data: mergedData },
      create: { id: "singleton", data: mergedData },
    });

    revalidatePath(POLICY_ROUTES[slug]);
    revalidatePath("/admin/policies");
    revalidatePath("/terms");
    revalidatePath("/");

    return { success: true, message: `${title} saved.` };
  } catch (err: any) {
    console.error("[savePolicy] error:", err);
    return { error: err.message || "Failed to save policy." };
  }
}