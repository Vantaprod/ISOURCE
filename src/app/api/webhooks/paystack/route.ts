export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "node:crypto";
import { generateFinanceDeliveriesForOrder } from "@/app/actions/generate-deliveries";
import { createKongaWaybill } from "@/lib/shipping/konga";
import { sendEmail } from "@/lib/email";
import { notify } from "@/lib/notify";
import { OrderConfirmation } from "@/emails/OrderConfirmation";
import { VendorNewOrder } from "@/emails/VendorNewOrder";
import { formatNairaShort } from "@/lib/format";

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

    const payment = await prisma.financePayment.findUnique({
      where: { reference },
    });
    if (!payment) {
      console.warn("[Paystack Webhook] Payment not found for ref:", reference);
      return NextResponse.json({ status: "not_found" });
    }

    if (BigInt(payment.amountKobo) !== amountKobo) {
      console.error(
        `[Paystack Webhook] AMOUNT MISMATCH ref=${reference} expected=${payment.amountKobo} got=${amountKobo}`
      );
      return NextResponse.json({ status: "amount_mismatch" });
    }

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

      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: "PROCESSING" },
      });
    });

    // 3. Side effects (Delivery + Konga Waybill)
    try {
      await generateFinanceDeliveriesForOrder(payment.orderId);

      const parentOrder = await prisma.order.findUnique({
        where: { id: payment.orderId },
      });

      const vendorOrders = await prisma.financeVendorOrder.findMany({
        where: { orderId: payment.orderId },
      });

      if (parentOrder) {
        for (const vo of vendorOrders) {
          try {
            const waybill = await createKongaWaybill({
              orderId: vo.orderNumber,
              receiverName:
                parentOrder.shippingFirstName +
                " " +
                parentOrder.shippingLastName,
              receiverPhone: parentOrder.shippingPhone,
              receiverEmail: parentOrder.guestEmail || undefined,
              deliveryAddress: parentOrder.shippingStreet || "Pickup",
              destinationState: parentOrder.shippingState,
              destinationLga: parentOrder.shippingCity,
              weightKg: 1,
              declaredValueKobo: Number(vo.subtotalKobo),
            });

            await prisma.financeDelivery.updateMany({
              where: { vendorOrderId: vo.id },
              data: {
                trackingNumber:
                  waybill.data?.waybillNumber ||
                  waybill.data?.trackingNumber,
                carrierCode: "KONGA",
              },
            });
          } catch (kongaErr) {
            console.error(
              `[Paystack Webhook] Konga waybill failed for ${vo.orderNumber}:`,
              kongaErr
            );
          }
        }
      }
    } catch (err) {
      console.error("[Paystack Webhook] Delivery generation failed:", err);
    }

    // 4. Emails + In-App Notifications
    try {
      const customer = await prisma.user.findUnique({
        where: { id: payment.customerId },
      });

      const parentOrder = await prisma.order.findUnique({
        where: { id: payment.orderId },
      });

      const vendorOrders = await prisma.financeVendorOrder.findMany({
        where: { orderId: payment.orderId },
        include: { vendor: { include: { user: true } } } as any,
      });

      const orderRef =
        parentOrder?.orderNumber || payment.orderId;

      if (customer?.id) {
        await notify({
          userId: customer.id,
          title: `Order Confirmed - ${orderRef}`,
          message: `Your payment of ${formatNairaShort(
            amountKobo
          )} was successful. Your order ${orderRef} is now being processed.`,
          type: "ORDER",
          linkUrl: `/account/orders/${payment.orderId}`,
        });
      }

      if (customer?.email) {
        await sendEmail({
          to: customer.email,
          subject: `Order Confirmed - ${orderRef}`,
          react: OrderConfirmation({
            customerName: customer.name || "Customer",
            orderId: orderRef,
            totalKobo: Number(amountKobo),
          }),
        });
      }

      for (const vo of vendorOrders) {
        const vendor = (vo as any).vendor;
        const email = vendor?.user?.email;
        const vendorUserId = vendor?.userId;

        if (vendorUserId) {
          await notify({
            userId: vendorUserId,
            title: `New Order Received - ${vo.orderNumber}`,
            message: `You have a new paid order (${vo.orderNumber}). Net payout: ${formatNairaShort(
              BigInt(vo.vendorNetKobo)
            )}. Please prepare it for dispatch.`,
            type: "ORDER",
            linkUrl: `/vendor/orders/${vo.id}`,
          });
        }

        if (email) {
          await sendEmail({
            to: email,
            subject: `New Order Received - ${vo.orderNumber}`,
            react: VendorNewOrder({
              vendorName: vendor?.name || "Vendor",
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