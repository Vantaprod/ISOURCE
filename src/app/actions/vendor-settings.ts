"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { compare, hash } from "bcryptjs";

type ActionState = {
  error?: string;
  success?: string;
} | null;

async function getVendorAndUser() {
  const session = await getSession();

  if (!session || session.role !== "VENDOR") {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const vendor = await prisma.vendor.findUnique({
    where: { userId: user.id },
  });

  if (!vendor) {
    throw new Error("Vendor profile not found");
  }

  return { user, vendor };
}

export async function updateVendorProfile(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const { vendor } = await getVendorAndUser();

    const name = String(formData.get("name") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const afterSalesPhone = String(
      formData.get("afterSalesPhone") || ""
    ).trim();

    if (name.length < 2) {
      return { error: "Store name must be at least 2 characters." };
    }

    await prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        name,
        description: description || null,
        afterSalesPhone: afterSalesPhone || null,
      },
    });

    revalidatePath("/vendor/settings");
    revalidatePath("/");

    return { success: "Profile updated successfully!" };
  } catch (error) {
    console.error("[VENDOR PROFILE UPDATE]", error);

    return {
      error: error instanceof Error
        ? error.message
        : "Failed to update profile.",
    };
  }
}

export async function updateVendorPassword(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const { user } = await getVendorAndUser();

    const currentPassword = String(
      formData.get("currentPassword") || ""
    );
    const newPassword = String(
      formData.get("newPassword") || ""
    );
    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );

    if (!currentPassword || !newPassword || !confirmPassword) {
      return { error: "All password fields are required." };
    }

    if (newPassword.length < 8) {
      return { error: "New password must be at least 8 characters." };
    }

    if (newPassword !== confirmPassword) {
      return { error: "New passwords do not match." };
    }

    if (!user.passwordHash) {
      return {
        error: "This account does not have a password configured.",
      };
    }

    const isValid = await compare(currentPassword, user.passwordHash);

    if (!isValid) {
      return { error: "Incorrect current password." };
    }

    const newHash = await hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    revalidatePath("/vendor/settings");

    return { success: "Password changed successfully!" };
  } catch (error) {
    console.error("[VENDOR PASSWORD UPDATE]", error);

    return {
      error: error instanceof Error
        ? error.message
        : "Failed to change password.",
    };
  }
}

const fulfillmentSchema = z.object({
  dispatchAddress: z.string().min(10, "Address must be at least 10 characters"),
  dispatchCity: z.string().min(2, "City is required"),
  dispatchState: z.string().min(2, "State is required"),
  dispatchPhone: z.string().min(10, "Valid phone number is required"),
  offersPickup: z.boolean(),
  pickupInstructions: z.string().optional(),
  deliveryNotes: z.string().optional(),
  fulfillmentMethods: z.array(z.string()).min(1, "Select at least one method"),
});

export async function updateVendorFulfillment(prevState: any, formData: FormData) {
  try {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");
    const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
    if (!vendor) throw new Error("Vendor not found");

    const rawData = {
      dispatchAddress: formData.get("dispatchAddress") as string,
      dispatchCity: formData.get("dispatchCity") as string,
      dispatchState: formData.get("dispatchState") as string,
      dispatchPhone: formData.get("dispatchPhone") as string,
      offersPickup: formData.get("offersPickup") === "on",
      pickupInstructions: formData.get("pickupInstructions") as string,
      deliveryNotes: formData.get("deliveryNotes") as string,
      fulfillmentMethods: formData.getAll("fulfillmentMethods") as string[],
    };

    const validated = fulfillmentSchema.parse(rawData);

    await prisma.vendor.update({
      where: { id: vendor.id },
      data: validated,
    });

    revalidatePath("/vendor/settings/fulfillment");
    return { success: true, message: "Fulfillment settings saved successfully!" };
  } catch (error: any) {
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    return { error: error.message || "Failed to save settings" };
  }
}
