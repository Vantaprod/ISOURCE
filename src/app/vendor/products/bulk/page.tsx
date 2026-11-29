import { prisma } from "@/lib/prisma";
import BulkProductPageClient from "./BulkClient";

export default async function BulkPage() {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, parentId: true }
  });
  return <BulkProductPageClient categories={categories as any} />;
}