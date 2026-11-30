export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import AddressManager from "./AddressManager";

export default async function AddressesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const addresses = await prisma.address.findMany({
    where: { userId: session.userId },
    orderBy: [
      { isDefault: "desc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <AddressManager
      initialAddresses={addresses.map((address) => ({
        id: address.id,
        label: address.label,
        firstName: address.firstName,
        lastName: address.lastName,
        phone: address.phone,
        street: address.street,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        isDefault: address.isDefault,
      }))}
    />
  );
}
