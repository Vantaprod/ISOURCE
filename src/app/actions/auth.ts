"use server";

import { prisma } from "@/lib/prisma";
import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, deleteSession, type Workspace } from "@/lib/session";
import { normalizeNigerianPhone } from "@/lib/phone";
import { sendOtpToUser, verifyLatestOtp } from "@/lib/otp";

function resolveFormData(a: any, b?: any): FormData {
  if (b instanceof FormData) return b;
  if (a instanceof FormData) return a;
  return new FormData();
}

function sanitizeNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\") || trimmed.includes("\n") || trimmed.includes("\r")) return null;
  return trimmed;
}

function buildWorkspaces(user: { id: string; name: string | null; vendor: { id: string; name: string } | null; }) {
  const workspaces: Workspace[] = [];
  if (user.vendor) workspaces.push({ id: user.vendor.id, type: "VENDOR", name: user.vendor.name || "My Store" });
  workspaces.push({ id: user.id, type: "CUSTOMER", name: user.name || "Customer" });
  return { workspaces, activeWorkspaceId: user.vendor ? user.vendor.id : user.id };
}

export async function loginAction(a: any, b?: any) {
  const formData = resolveFormData(a, b);
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = formData.get("password") as string | null;
  const safeNext = sanitizeNext(formData.get("next") as string | null);

  if (!email || !password) return { error: "Please provide email and password" };

  try {
    const user = await prisma.user.findUnique({ where: { email }, include: { vendor: true } });
    if (!user || !user.passwordHash) {
      return { error: "Account not found. Please check your email or create a new account." };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) return { error: "Invalid password. Please try again." };

    if ((user as any).requiresVerification) {
      try {
        await sendOtpToUser({ id: user.id, email: user.email, name: user.name, phone: user.phone });
      } catch (otpErr) {
        console.error("OTP send failed on login:", otpErr);
      }
      return {
        requiresVerification: true,
        email: user.email,
        message: "Please verify your account. We sent a new code to your email and phone.",
      };
    }

    const { workspaces, activeWorkspaceId } = buildWorkspaces({
      id: user.id,
      name: user.name,
      vendor: user.vendor ? { id: user.vendor.id, name: user.vendor.name } : null,
    });

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces,
      activeWorkspaceId,
    });

    let destination = safeNext || "/account";
    if (!safeNext) {
      if (user.role === "ADMIN") destination = "/admin";
      else if (user.vendor || user.role === "VENDOR") destination = "/vendor";
      else destination = "/account";
    }

    return { success: true, redirectTo: destination };
  } catch (error: any) {
    console.error("Login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}

export async function verifyOtpAction(a: any, b?: any) {
  const formData = resolveFormData(a, b);
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const code = (formData.get("code") as string | null)?.trim() || "";
  const safeNext = sanitizeNext(formData.get("next") as string | null);

  if (!email || !code) return { error: "Email and verification code are required." };
  if (!/^\d{6}$/.test(code)) return { error: "Enter the 6-digit code." };

  try {
    const user = await prisma.user.findUnique({ where: { email }, include: { vendor: true } });
    if (!user) return { error: "Account not found." };

    const valid = await verifyLatestOtp(user.id, code);
    if (!valid) return { error: "Invalid or expired code. Please request a new one." };

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        phoneVerifiedAt: new Date(),
        requiresVerification: false,
      } as any,
    });

    const { workspaces, activeWorkspaceId } = buildWorkspaces({
      id: user.id,
      name: user.name,
      vendor: user.vendor ? { id: user.vendor.id, name: user.vendor.name } : null,
    });

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces,
      activeWorkspaceId,
    });

    let destination = safeNext || "/account";
    if (!safeNext) {
      if (user.role === "ADMIN") destination = "/admin";
      else if (user.vendor || user.role === "VENDOR") destination = "/vendor";
      else destination = "/account";
    }

    return { success: true, redirectTo: destination };
  } catch (error: any) {
    console.error("Verify OTP error:", error);
    return { error: "Verification failed. Please try again." };
  }
}

export async function resendOtpAction(a: any, b?: any) {
  const formData = resolveFormData(a, b);
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  if (!email) return { error: "Email is required." };

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { error: "Account not found." };

    await sendOtpToUser({
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
    });

    return { success: true, message: "A new code was sent to your email and phone." };
  } catch (error: any) {
    console.error("Resend OTP error:", error);
    return { error: "Could not resend code. Please try again." };
  }
}

export async function registerCustomer(a: any, b?: any) {
  const formData = resolveFormData(a, b);
  const firstName = (formData.get("firstName") as string | null)?.trim() || "";
  const lastName = (formData.get("lastName") as string | null)?.trim() || "";
  const fallbackName = (formData.get("name") as string | null)?.trim() || "";
  const name = `${firstName} ${lastName}`.trim() || fallbackName;
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const rawPhone = (formData.get("phone") as string | null)?.trim() || "";
  const password = formData.get("password") as string | null;
  const safeNext = sanitizeNext(formData.get("next") as string | null);

  if (!name || !email || !password || !rawPhone) {
    return { error: "Please fill in all required fields." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const phone = normalizeNigerianPhone(rawPhone);
  if (!phone) {
    return { error: "Enter a valid Nigerian phone number (e.g. 08012345678)." };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      if ((existing as any).requiresVerification) {
        try {
          await sendOtpToUser({
            id: existing.id,
            email: existing.email,
            name: existing.name,
            phone: existing.phone,
          });
        } catch (otpErr) {
          console.error("Resend OTP for existing unverified user failed:", otpErr);
        }
        return {
          success: true,
          requiresVerification: true,
          email: existing.email,
          message: "We resent a 6-digit verification code to your email and phone.",
        };
      }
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
        requiresVerification: true,
      } as any,
    });

    try {
      await sendOtpToUser({
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
      });
    } catch (otpErr) {
      console.error("OTP send after register failed:", otpErr);
    }

    return {
      success: true,
      requiresVerification: true,
      email: user.email,
      message: "We sent a 6-digit verification code to your email and phone.",
    };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "Failed to create account. Please try again." };
  }
}

export async function registerAction(a: any, b?: any) {
  return registerCustomer(a, b);
}

export async function adminLoginAction(a: any, b?: any) {
  const formData = resolveFormData(a, b);
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = formData.get("password") as string | null;

  if (!email || !password) return { error: "Please provide email and password" };

  try {
    const user = await prisma.user.findUnique({ where: { email }, include: { vendor: true } });
    if (!user || !user.passwordHash) return { error: "Account not found." };

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) return { error: "Invalid password. Please try again." };

    if (user.role !== "ADMIN") {
      return { error: "Access denied. This portal is for Isource staff/admin accounts only." };
    }

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces: [{ id: user.id, type: "CUSTOMER" as const, name: user.name || "Admin" }],
      activeWorkspaceId: user.id,
    });
  } catch (error: any) {
    console.error("Admin login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect("/admin");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/");
}

export async function vendorLoginAction(a: any, b?: any) {
  const formData = resolveFormData(a, b);
  const email = (formData.get("email") as string | null)?.trim().toLowerCase();
  const password = formData.get("password") as string | null;

  if (!email || !password) return { error: "Please provide email and password" };

  try {
    const user = await prisma.user.findUnique({ where: { email }, include: { vendor: true } });
    if (!user || !user.passwordHash) {
      return { error: "Account not found. Please check your email." };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) return { error: "Invalid password. Please try again." };

    if (!user.vendor && user.role !== "VENDOR") {
      return { error: "This is the Seller login. Please use a Seller account." };
    }

    const vendorName = user.vendor?.name || user.name || "My Store";

    await createSession({
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role,
      workspaces: [
        ...(user.vendor ? [{ id: user.vendor.id, type: "VENDOR" as const, name: vendorName }] : []),
        { id: user.id, type: "CUSTOMER" as const, name: user.name || "Customer" },
      ],
      activeWorkspaceId: user.vendor?.id ?? user.id,
    });
  } catch (error: any) {
    console.error("Vendor login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect("/vendor");
}