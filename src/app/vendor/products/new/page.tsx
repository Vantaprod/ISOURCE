import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { ProductForm } from "../ProductForm";
import { createProduct } from "@/app/actions/vendor";

export default async function NewProductPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor/apply");

  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, parentId: true }
  });

  // Fetch only APPROVED brands for this vendor
  const brands = await prisma.brand.findMany({
    where: { ownerId: vendor.userId, status: "APPROVED" },
    select: { id: true, name: true }
  });

  return (
    <div className="p-6 md:p-10">
      <ProductForm 
        formAction={createProduct} 
        isPending={false} 
        categories={categories as any} 
        brands={brands}
      />
    </div>
  );
}