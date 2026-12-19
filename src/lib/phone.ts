export function normalizeNigerianPhone(input: string | null | undefined): string | null {
  if (!input) return null;
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;

  // 08012345678
  if (/^0[789][01]\d{8}$/.test(digits)) return "234" + digits.slice(1);
  // 8012345678
  if (/^[789][01]\d{8}$/.test(digits)) return "234" + digits;
  // 2348012345678
  if (/^234[789][01]\d{8}$/.test(digits)) return digits;

  return null;
}