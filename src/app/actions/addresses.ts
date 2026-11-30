"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  street: z.string().trim().min(5).max(250),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(20).optional(),
  isDefault: z.boolean(),
});

type AddressInput = z.infer<typeof addressSchema>;

function normalizeAddress(data: AddressInput) {
  return {
    label: data.label?.trim() || null,
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    street: data.street,
    city: data.city,
    state: data.state,
    postalCode: data.postalCode?.trim() || null,
    isDefault: data.isDefault,
  };
}

export async function createAddress(rawData: AddressInput) {
  const session = await getSession();
  if (!session) return { error: "Please sign in to manage your addresses." };

  const parsed = addressSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the address details." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const count = await tx.address.count({
        where: { userId: session.userId },
      });

      const makeDefault = parsed.data.isDefault || count === 0;

      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId: session.userId },
          data: { isDefault: false },
        });
      }

      await tx.address.create({
        data: {
          ...normalizeAddress(parsed.data),
          isDefault: makeDefault,
          userId: session.userId,
        },
      });
    });

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error) {
    console.error("[createAddress]", error);
    return { error: "Unable to save this address. Please try again." };
  }
}

export async function updateAddress(addressId: string, rawData: AddressInput) {
  const session = await getSession();
  if (!session) return { error: "Please sign in to manage your addresses." };

  if (!addressId || typeof addressId !== "string") {
    return { error: "Invalid address." };
  }

  const parsed = addressSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the address details." };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.address.findFirst({
        where: { id: addressId, userId: session.userId },
      });

      if (!existing) return false;

      if (parsed.data.isDefault) {
        await tx.address.updateMany({
          where: { userId: session.userId, NOT: { id: addressId } },
          data: { isDefault: false },
        });
      }

      await tx.address.update({
        where: { id: addressId },
        data: {
          ...normalizeAddress(parsed.data),
          isDefault: parsed.data.isDefault || existing.isDefault,
        },
      });

      if (!parsed.data.isDefault && existing.isDefault) {
        const replacement = await tx.address.findFirst({
          where: { userId: session.userId, NOT: { id: addressId } },
          orderBy: { createdAt: "asc" },
        });

        if (replacement) {
          await tx.address.update({
            where: { id: replacement.id },
            data: { isDefault: true },
          });

          await tx.address.update({
            where: { id: addressId },
            data: { isDefault: false },
          });
        }
      }

      return true;
    });

    if (!updated) return { error: "Address not found." };

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error) {
    console.error("[updateAddress]", error);
    return { error: "Unable to update this address. Please try again." };
  }
}

export async function deleteAddress(addressId: string) {
  const session = await getSession();
  if (!session) return { error: "Please sign in to manage your addresses." };

  if (!addressId || typeof addressId !== "string") {
    return { error: "Invalid address." };
  }

  try {
    const deleted = await prisma.$transaction(async (tx) => {
      const existing = await tx.address.findFirst({
        where: { id: addressId, userId: session.userId },
      });

      if (!existing) return false;

      await tx.address.delete({
        where: { id: addressId },
      });

      if (existing.isDefault) {
        const replacement = await tx.address.findFirst({
          where: { userId: session.userId },
          orderBy: { createdAt: "asc" },
        });

        if (replacement) {
          await tx.address.update({
            where: { id: replacement.id },
            data: { isDefault: true },
          });
        }
      }

      return true;
    });

    if (!deleted) return { error: "Address not found." };

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error) {
    console.error("[deleteAddress]", error);
    return { error: "Unable to delete this address. Please try again." };
  }
}
