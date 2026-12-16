"use server";

import { prisma } from "@/lib/prisma";
import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, deleteSession, type Workspace } from "@/lib/session";

function sanitizeNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (
    trimmed.includes("\\") ||
    trimmed.includes("\n") ||
    trimmed.includes("\r")
  ) {
    return null;
  }
  return trimmed;
}

function buildWorkspaces(user: {
  id: string;
  name: string | null;
  vendor: { id: string; name: string } | null;
}): { workspaces: Workspace[]; activeWorkspaceId: string } {
  const workspaces: Workspace[] = [];

  if (user.vendor) {
    workspaces.push({
      id: user.vendor.id,
      type: "VENDOR",
      name: user.vendor.name || "My Store",
    });
  }

  workspaces.push({
    id: user.id,
    type: "CUSTOMER",
    name: user.name || "Customer",
  });

  const activeWorkspaceId = user.vendor ? user.vendor.id : user.id;
  return { workspaces, activeWorkspaceId };
}

export async function loginAction(formData: FormData) {
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = formData.get("password") as string | null;
  const safeNext = sanitizeNext(formData.get("next") as string | null);

  if (!email || !password) {
    return { error: "Please provide email and password" };
  }

  let destination = safeNext || "/account";

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { vendor: true },
    });

    if (!user || !user.passwordHash) {
      return {
        error:
          "Account not found. Please check your email or create a new account.",
      };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) {
      return { error: "Invalid password. Please try again." };
    }

    const { workspaces, activeWorkspaceId } = buildWorkspaces({
      id: user.id,
      name: user.name,
      vendor: user.vendor
        ? { id: user.vendor.id, name: user.vendor.name }
        : null,
    });

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces,
      activeWorkspaceId,
    });

    if (!safeNext) {
      if (user.role === "ADMIN") {
        destination = "/admin";
      } else if (user.vendor || user.role === "VENDOR") {
        destination = "/vendor";
      } else {
        destination = "/account";
      }
    }
  } catch (error: any) {
    console.error("Login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect(destination);
}

// ============================================================
// Staff / Admin Login
// ============================================================
export async function adminLoginAction(formData: FormData) {
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = formData.get("password") as string | null;

  if (!email || !password) {
    return { error: "Please provide email and password" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { vendor: true },
    });

    if (!user || !user.passwordHash) {
      return { error: "Account not found." };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) {
      return { error: "Invalid password. Please try again." };
    }

    if (user.role !== "ADMIN") {
      return {
        error:
          "Access denied. This portal is for Isource staff/admin accounts only.",
      };
    }

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces: [
        { id: user.id, type: "CUSTOMER" as const, name: user.name || "Admin" },
      ],
      activeWorkspaceId: user.id,
    });
  } catch (error: any) {
    console.error("Admin login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect("/admin");
}

// ============================================================
// Customer Registration
// ============================================================
export async function registerCustomer(formData: FormData) {
  const firstName = (formData.get("firstName") as string | null)?.trim() || "";
  const lastName = (formData.get("lastName") as string | null)?.trim() || "";
  const fallbackName = (formData.get("name") as string | null)?.trim() || "";
  const name = `${firstName} ${lastName}`.trim() || fallbackName;

  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const phone = (formData.get("phone") as string | null)?.trim() || null;
  const password = formData.get("password") as string | null;
  const safeNext = sanitizeNext(formData.get("next") as string | null);

  if (!name || !email || !password) {
    return { error: "Please fill in all required fields." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { error: "An account with this email already exists." };
    }

    const passwordHash = await hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "CUSTOMER",
      },
    });

    // Auto sign-in so the user goes straight to checkout
    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name || name,
      role: user.role,
      workspaces: [
        {
          id: user.id,
          type: "CUSTOMER",
          name: user.name || name,
        },
      ],
      activeWorkspaceId: user.id,
    });

    return {
      success: true,
      message: "Account created.",
      redirectTo: safeNext || "/account",
    };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "Failed to create account. Please try again." };
  }
}

// Alias for any other file importing registerAction
export async function registerAction(formData: FormData) {
  return registerCustomer(formData);
}

// ============================================================
// Logout
// ============================================================
export async function logoutAction() {
  await deleteSession();
  redirect("/");
}

// ============================================================
// Vendor-Specific Login
// ============================================================
export async function vendorLoginAction(formData: FormData) {
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = formData.get("password") as string | null;

  if (!email || !password) {
    return { error: "Please provide email and password" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { vendor: true },
    });

    if (!user || !user.passwordHash) {
      return { error: "Account not found. Please check your email." };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) {
      return { error: "Invalid password. Please try again." };
    }

    if (!user.vendor && user.role !== "VENDOR") {
      return {
        error: "This is the Seller login. Please use a Seller account.",
      };
    }

    const vendorName = user.vendor?.name || user.name || "My Store";

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces: [
        ...(user.vendor
          ? [{ id: user.vendor.id, type: "VENDOR" as const, name: vendorName }]
          : []),
        {
          id: user.id,
          type: "CUSTOMER" as const,
          name: user.name || "Customer",
        },
      ],
      activeWorkspaceId: user.vendor?.id ?? user.id,
    });
  } catch (error: any) {
    console.error("Vendor login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect("/vendor");
}