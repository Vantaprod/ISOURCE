"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function initializePayment(data: { orderId: string, email: string, amountKobo: number }) {
  const session = await getSession();
  if (!session?.userId) return { success: false, error: "Unauthorized" };

  try {
    const reference = `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 1. Create the payment record in the database
    await prisma.financePayment.create({
      data: {
        orderId: data.orderId,
        customerId: session.userId,
        provider: "PAYSTACK",
        status: "PENDING",
        reference,
        amountKobo: BigInt(data.amountKobo),
      }
    });

    // 2. Call Paystack API to initialize
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        amount: data.amountKobo,
        reference: reference,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkout/payment-callback`,
      }),
    });

    const json = await response.json();

    if (!json.status) {
      throw new Error(json.message || "Failed to initialize Paystack");
    }

    return { success: true, authorizationUrl: json.data.authorization_url };
  } catch (error: any) {
    console.error("Paystack Init Error:", error);
    return { success: false, error: error.message };
  }
}