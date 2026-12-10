import { getAllProducts } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import CheckoutClient from "./CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const allProducts = await getAllProducts();
  
  const session = await getSession();
  let walletBalanceKobo = 0;
  
  if (session?.userId) {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { walletBalanceKobo: true }
    });
    walletBalanceKobo = Number(user?.walletBalanceKobo || 0);
  }

  return <CheckoutClient allProducts={allProducts} walletBalanceKobo={walletBalanceKobo} />;
}