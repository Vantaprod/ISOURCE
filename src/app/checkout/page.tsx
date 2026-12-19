import { getAllProducts } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import CheckoutClient from "./CheckoutClient";
import { getPaymentSettings } from "@/lib/payment-settings";
import { hasAcceptedTerms } from "@/lib/terms";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getSession();

  if (!session?.userId) {
    redirect("/login?next=/checkout");
  }

  if (!(await hasAcceptedTerms())) {
    redirect("/?terms=required");
  }

  const [allProducts, paymentSettings] = await Promise.all([
    getAllProducts(),
    getPaymentSettings(),
  ]);

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { walletBalanceKobo: true },
  });

  const walletBalanceKobo = Number(user?.walletBalanceKobo || 0);

  return (
    <CheckoutClient
      allProducts={allProducts}
      walletBalanceKobo={walletBalanceKobo}
      paymentSettings={paymentSettings}
    />
  );
}