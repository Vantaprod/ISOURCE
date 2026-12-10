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