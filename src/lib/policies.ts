import { prisma } from "@/lib/prisma";
import {
  POLICY_DEFAULTS,
  POLICY_SLUGS,
  type Policy,
  type PolicySlug,
} from "./policies-shared";

export * from "./policies-shared";

function readPoliciesJson(setting: { data: unknown } | null): Record<string, any> {
  const data = (setting?.data as any) || {};
  return data.policies && typeof data.policies === "object"
    ? (data.policies as Record<string, any>)
    : {};
}

export async function getPolicy(slug: PolicySlug): Promise<Policy> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "singleton" },
      select: { data: true },
    });
    const policies = readPoliciesJson(setting);
    const stored = policies[slug];
    const fallback = POLICY_DEFAULTS[slug];
    return {
      slug,
      title: stored?.title || fallback.title,
      content: stored?.content || fallback.content,
      updatedAt: stored?.updatedAt || new Date().toISOString(),
    };
  } catch (err) {
    console.error("[getPolicy] failed, using defaults:", err);
    const fallback = POLICY_DEFAULTS[slug];
    return {
      slug,
      title: fallback.title,
      content: fallback.content,
      updatedAt: new Date().toISOString(),
    };
  }
}

export async function getAllPolicies(): Promise<Policy[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "singleton" },
      select: { data: true },
    });
    const policies = readPoliciesJson(setting);

    return POLICY_SLUGS.map((slug) => {
      const stored = policies[slug];
      const fallback = POLICY_DEFAULTS[slug];
      return {
        slug,
        title: stored?.title || fallback.title,
        content: stored?.content || fallback.content,
        updatedAt: stored?.updatedAt || new Date().toISOString(),
      };
    });
  } catch (err) {
    console.error("[getAllPolicies] failed, using defaults:", err);
    return POLICY_SLUGS.map((slug) => ({
      slug,
      title: POLICY_DEFAULTS[slug].title,
      content: POLICY_DEFAULTS[slug].content,
      updatedAt: new Date().toISOString(),
    }));
  }
}