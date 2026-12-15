import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { VendorShell } from "@/components/vendor/VendorShell";

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  let vendor = null;
  if (session?.userId) {
    vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        status: true,
      },
    });
  }

  return (
    <VendorShell user={session} vendor={vendor}>
      {children}
    </VendorShell>
  );
}