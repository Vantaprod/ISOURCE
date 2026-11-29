import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { ProductForm } from "../ProductForm";
import { createProduct } from "@/app/actions/vendor";

export default async function NewProductPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  // Fetch categories ensuring we get the slug for the form
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, parentId: true }
  });

  return (
    <div className="p-6 md:p-10">
      <ProductForm 
        formAction={createProduct} 
        isPending={false} 
        categories={categories as any} 
      />
    </div>
  );
}