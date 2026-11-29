import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { ProductForm } from "../../ProductForm";
import { updateProduct } from "@/app/actions/vendor";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor/apply");

  const product = await prisma.product.findUnique({
    where: { id: resolvedParams.id, vendorId: vendor.id },
    include: { images: true }
  });

  if (!product) notFound();

  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true }
  });

  // Bind the product ID to the update action
  const updateActionWithId = updateProduct.bind(null, product.id);

  // Format initial data for the form
  const initialData = {
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    categorySlug: categories.find(c => c.id === product.categoryId)?.slug || "",
    sku: product.sku,
    priceNaira: Number(product.priceKobo) / 100,
    originalPriceNaira: product.originalPriceKobo ? Number(product.originalPriceKobo) / 100 : undefined,
    stock: product.stock,
    imageUrl: product.images[0]?.url || "",
  };

  return (
    <div className="p-6 md:p-10">
      <ProductForm 
        formAction={updateActionWithId} 
        isPending={false} 
        categories={categories as any} 
        initialData={initialData}
      />
    </div>
  );
}