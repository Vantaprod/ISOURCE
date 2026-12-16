import { prisma } from "@/lib/prisma";

export type PaymentSettings = {
  payNowEnabled: boolean;
  payOnPickupEnabled: boolean;
};

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  payNowEnabled: true,
  payOnPickupEnabled: false, // Disabled by default ("Coming Soon")
};

export async function getPaymentSettings(): Promise<PaymentSettings> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "singleton" },
      select: { data: true },
    });

    const data = (setting?.data as any) || {};
    const stored = data.paymentSettings || {};

    return {
      payNowEnabled:
        typeof stored.payNowEnabled === "boolean"
          ? stored.payNowEnabled
          : DEFAULT_PAYMENT_SETTINGS.payNowEnabled,
      payOnPickupEnabled:
        typeof stored.payOnPickupEnabled === "boolean"
          ? stored.payOnPickupEnabled
          : DEFAULT_PAYMENT_SETTINGS.payOnPickupEnabled,
    };
  } catch (err) {
    console.error("[getPaymentSettings] failed, using defaults:", err);
    return DEFAULT_PAYMENT_SETTINGS;
  }
}