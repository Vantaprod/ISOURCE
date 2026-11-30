import Link from "next/link";
import { processSuccessfulPayment } from "@/lib/payments/process-payment";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PaymentCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference || params.trxref;

  if (!reference) {
    return (
      <main className="mx-auto max-w-lg p-8 text-center">
        <h1 className="text-2xl font-bold">Payment reference missing</h1>
        <p className="mt-3 text-sm text-muted">
          We could not identify this payment.
        </p>
        <Link href="/account" className="inline-block mt-6 text-primary">
          Return to your account
        </Link>
      </main>
    );
  }

  let errorMessage: string | null = null;

  try {
    await processSuccessfulPayment(reference);
  } catch (error) {
    console.error("Checkout Payment Callback Error:", error);
    errorMessage = "We could not verify this payment. Please contact support if money was deducted.";
  }

  const payment = await prisma.financePayment.findUnique({
    where: { reference },
  });

  const successful = payment?.status === "SUCCESSFUL";

  return (
    <main className="mx-auto max-w-lg p-8 text-center">
      {successful ? (
        <>
          <h1 className="text-2xl font-bold text-green-700">
            Payment successful
          </h1>
          <p className="mt-3 text-sm text-muted">
            Your payment has been verified and your order has been confirmed.
          </p>
          <p className="mt-3 text-xs text-muted">
            Order reference: {payment.orderId}
          </p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-red-600">
            Payment not confirmed
          </h1>
          <p className="mt-3 text-sm text-muted">
            {errorMessage || "Your payment has not been confirmed."}
          </p>
          <p className="mt-3 text-xs text-muted">
            Reference: {reference}
          </p>
        </>
      )}

      <Link
        href="/account"
        className="inline-flex mt-6 h-11 items-center justify-center rounded bg-primary px-6 text-sm font-semibold text-white"
      >
        View my account
      </Link>
    </main>
  );
}
