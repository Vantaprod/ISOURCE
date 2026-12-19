import { cookies } from "next/headers";

export const TERMS_COOKIE = "isource_terms_v1";

export async function hasAcceptedTerms(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    return cookieStore.get(TERMS_COOKIE)?.value === "accepted";
  } catch {
    return false;
  }
}