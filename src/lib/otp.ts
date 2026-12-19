import * as React from "react";
import { prisma } from "./prisma";
import { sendEmail } from "./email";
import { sendSms } from "./sms";
import OtpVerificationEmail from "@/emails/OtpVerificationEmail";

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function createOtp(userId: string) {
  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.verificationCode.create({
    data: { userId, code, expiresAt },
  });

  return { code, expiresAt };
}

export async function sendOtpToUser(user: {
  id: string;
  email: string;
  name?: string | null;
  phone?: string | null;
}) {
  const { code } = await createOtp(user.id);

  const message = `Your Isource verification code is ${code}. It expires in 10 minutes. Do not share this code.`;

  if (user.phone) {
    await sendSms({ to: user.phone, message });
  }

  try {
    await sendEmail({
      to: user.email,
      subject: "Your Isource verification code",
      react: React.createElement(OtpVerificationEmail, {
        name: user.name || "there",
        code,
        expiresInMinutes: 10,
      }),
    });
  } catch (err) {
    console.error("[OTP] email failed:", err);
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(`[DEV OTP] ${user.email} -> ${code}`);
  }

  return { code };
}

export async function verifyLatestOtp(userId: string, code: string): Promise<boolean> {
  const record = await prisma.verificationCode.findFirst({
    where: {
      userId,
      code,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) return false;

  await prisma.verificationCode.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  return true;
}