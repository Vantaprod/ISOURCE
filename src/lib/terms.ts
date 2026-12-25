import { cookies } from "next/headers";

export const TERMS_COOKIE = "isource_terms_v1";
export const TERMS_VERSION = "1";

/**
 * Server-side check. Returns true only when the user has explicitly accepted.
 * Uses cookie so no DB migration is needed.
 */
export async function hasAcceptedTerms(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    return cookieStore.get(TERMS_COOKIE)?.value === "accepted";
  } catch {
    return false;
  }
}
