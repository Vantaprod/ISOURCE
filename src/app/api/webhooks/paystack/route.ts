import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "node:crypto";
import { generateFinanceDeliveriesForOrder } from "@/app/actions/generate-deliveries";
import { sendEmail } from "@/lib/email";
import { OrderConfirmation } from "@/emails/OrderConfirmation";
import { VendorNewOrder } from "@/emails/VendorNewOrder";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY || "")
      .update(body)
      .digest("hex");

    const signature = req.headers.get("x-paystack-signature");

    if (hash !== signature) {
      console.warn("[Paystack Webhook] Invalid signature");
      return NextResponse.json({ status: "unauthorized" }, { status: 401 });
    }

    const event = JSON.parse(body);

    if (event.event !== "charge.success") {
      return NextResponse.json({ status: "ignored" });
    }

    const reference = event.data.reference;
    const amountKobo = BigInt(event.data.amount);

    // 1. Fetch payment + guard amount mismatch
    const payment = await prisma.financePayment.findUnique({ where: { reference } });
    if (!payment) {
      console.warn("[Paystack Webhook] Payment not found for ref:", reference);
      return NextResponse.json({ status: "not_found" });
    }

    if (BigInt(payment.amountKobo) !== amountKobo) {
      console.error(
        `[Paystack Webhook] AMOUNT MISMATCH ref=${reference} expected=${payment.amountKobo} got=${amountKobo}`
      );
      // Do not mark as paid. Return 200 so Paystack doesn't retry forever —
      // this needs manual investigation, not retries.
      return NextResponse.json({ status: "amount_mismatch" });
    }

    // 2. Idempotency — transaction does the state flip atomically
    if (payment.status === "SUCCESSFUL") {
      return NextResponse.json({ status: "already_processed" });
    }

    await prisma.$transaction(async (tx) => {
      await tx.financePayment.update({
        where: { id: payment.id },
        data: { status: "SUCCESSFUL", paidAt: new Date() },
      });

      await tx.financeVendorOrder.updateMany({
        where: { orderId: payment.orderId },
        data: { status: "PROCESSING" },
      });

      // ✅ B2 FIX: sync customer-facing order status
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: "PROCESSING" },
      });
    });

    // 3. Side effects outside the transaction (they may take seconds)
    try {
      await generateFinanceDeliveriesForOrder(payment.orderId);
    } catch (err) {
      console.error("[Paystack Webhook] Delivery generation failed:", err);
    }

    // 4. Emails — best-effort
    try {
      const customer = await prisma.user.findUnique({ where: { id: payment.customerId } });
      const vendorOrders = await prisma.financeVendorOrder.findMany({
        where: { orderId: payment.orderId },
        include: { vendor: { include: { user: true } } } as any,
      });

      if (customer?.email) {
        await sendEmail({
          to: customer.email,
          subject: `Order Confirmed - ${payment.orderId}`,
          react: OrderConfirmation({
            customerName: customer.name || "Customer",
            orderId: payment.orderId,
            totalKobo: Number(amountKobo),
          }),
        });
      }

      for (const vo of vendorOrders) {
        const email = (vo as any).vendor?.user?.email;
        if (email) {
          await sendEmail({
            to: email,
            subject: `New Order Received - ${vo.orderNumber}`,
            react: VendorNewOrder({
              vendorName: (vo as any).vendor.name,
              orderNumber: vo.orderNumber,
              vendorNetKobo: Number(vo.vendorNetKobo),
            }),
          });
        }
      }
    } catch (emailErr) {
      console.error("[Paystack Webhook] Email failed:", emailErr);
    }

    return NextResponse.json({ status: "success" });
  } catch (error) {
    console.error("[Paystack Webhook] Error:", error);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}