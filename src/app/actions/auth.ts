"use server";

import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Please provide email and password" };
  }

  try {
    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { vendor: true } 
    });

    if (!user || !user.passwordHash) {
      return { error: "Account not found. Please check your email or create a new account." };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) {
      return { error: "Invalid password. Please try again." };
    }

    // Set the session cookie
    (await cookies()).set("session", JSON.stringify({ 
      userId: user.id, 
      role: user.role,
      email: user.email,
      name: user.name
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    // 🚦 SMART REDIRECTION BASED ON ROLE
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
      redirect("/admin");
    } else if (user.vendor || user.role === "VENDOR") {
      redirect("/vendor");
    } else {
      redirect("/account");
    }

  } catch (error: any) {
    // If Next.js throws a redirect error, we must re-throw it
    if (error.message === "NEXT_REDIRECT") throw error;
    console.error("Login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}
// ============================================================
// Customer Registration
// ============================================================
export async function registerCustomer(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) {
    return { error: "All fields are required" };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return { error: "An account with this email already exists" };

    const { hash } = await import("bcryptjs");
    const passwordHash = await hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "CUSTOMER",
      },
    });

    return { success: true, message: "Account created. Please log in." };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "Failed to create account. Please try again." };
  }
}

// ============================================================
// Logout (used by Header + Admin layout)
// ============================================================
export async function logoutAction() {
  const { cookies } = await import("next/headers");
  (await cookies()).delete("session");
  const { redirect } = await import("next/navigation");
  redirect("/");
}
// ============================================================
// Vendor-Specific Login
// ============================================================
export async function vendorLoginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Please provide email and password" };
  }

  try {
    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { vendor: true } 
    });

    if (!user || !user.passwordHash) {
      return { error: "Account not found. Please check your email." };
    }

    const isValid = await compare(password, user.passwordHash);
    if (!isValid) {
      return { error: "Invalid password. Please try again." };
    }

    // 🚨 THE STRICT CHECK: Must be a vendor
    if (!user.vendor && user.role !== "VENDOR") {
      return { error: "This is the Seller login. Please use a Seller account." };
    }

    // Set session cookie
    (await cookies()).set("session", JSON.stringify({ 
      userId: user.id, 
      role: user.role,
      email: user.email,
      name: user.name
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    // Send strictly to the vendor dashboard
    redirect("/vendor");

  } catch (error: any) {
    if (error.message === "NEXT_REDIRECT") throw error;
    console.error("Vendor login error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}