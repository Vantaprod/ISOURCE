"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logAudit } from "@/lib/audit";`r`nimport { uploadToCloudinary } from "@/lib/cloudinary";

// --- HELPER ---
async function getVendorId() {
  const session = await getSession();
  if (!session?.userId) throw new Error("Unauthorized");
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) throw new Error("Vendor profile not found");
  return vendor.id;
}

;base64,${buffer.toString("base64")}`;
}

// --- SINGLE PRODUCT ---
const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  shortDescription: z.string().min(10, "Short description is too short"),
  description: z.string().min(20, "Description is too short"),
  categorySlug: z.string().min(1, "Category is required"),
  sku: z.string().min(2, "SKU is required"),
  priceNaira: z.coerce.number().min(1, "Price must be greater than 0"),
  originalPriceNaira: z.preprocess((val) => (val === "" || val === null || val === undefined ? undefined : Number(val)), z.number({ required_error: "Original price is required" })),
  stock: z.coerce.number().min(0, "Stock cannot be negative"),
  
  brandName: z.string().min(1, "Brand is required. Type 'Generic' if none."),
  model: z.string().min(1, "Model name is required"),
  countryOfProduction: z.string().min(1, "Country of production is required"),
  pickupAddress: z.string().min(10, "Pickup address is required (min 10 characters)."),
  
  size: z.string().optional(),
  color: z.string().optional(),
  weightKg: z.coerce.number().optional(),
  highlights: z.string().optional(),
  manufacturer: z.string().optional(),
  warrantyDuration: z.string().optional(),
  warrantyTypes: z.array(z.string()).optional(),
  youtubeId: z.string().optional(),
}).refine((data) => {
  if (data.originalPriceNaira <= data.priceNaira) return false;
  return true;
}, {
  message: "Original price must be greater than the current price",
  path: ["originalPriceNaira"],
});

export async function createProduct(prevState: any, formData: FormData) {
  try {
    const vendorId = await getVendorId();
    const rawData = Object.fromEntries(formData.entries());
    
    // Explicitly handle arrays from FormData
    rawData.warrantyTypes = formData.getAll("warrantyTypes") as string[];

    if (rawData.priceNaira) rawData.priceNaira = String(rawData.priceNaira).replace(/,/g, "");
    if (rawData.originalPriceNaira) rawData.originalPriceNaira = String(rawData.originalPriceNaira).replace(/,/g, "");

    const validated = productSchema.parse(rawData);

    const existingSku = await prisma.product.findUnique({ where: { sku: validated.sku } });
    if (existingSku) return { error: "A product with this SKU already exists." };

    const category = await prisma.category.findUnique({ where: { slug: validated.categorySlug } });
    if (!category) return { error: "Invalid category selected" };

    const imageFiles = formData.getAll("imageFiles") as File[];
    const imageUrls: string[] = [];
    for (const file of imageFiles) {
      if (file.size > 0) {
        const url = await uploadToCloudinary(file, "isource/products");
        imageUrls.push(url);
      }
    }

    await prisma.product.create({
      data: {
        name: validated.name,
        shortDescription: validated.shortDescription,
        description: validated.description,
        slug: validated.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
        sku: validated.sku,
        publicSku: `PUB-${Date.now()}`,
        priceKobo: Math.round(validated.priceNaira * 100),
        originalPriceKobo: Math.round(validated.originalPriceNaira * 100),
        stock: validated.stock,
        vendorId: vendorId,
        categoryId: category.id,
        
        brandName: validated.brandName,
        model: validated.model,
        countryOfProduction: validated.countryOfProduction,
        pickupAddress: validated.pickupAddress,
        
        size: validated.size,
        color: validated.color,
        weightKg: validated.weightKg,
        highlights: validated.highlights,
        manufacturer: validated.manufacturer,
        warrantyDuration: validated.warrantyDuration,
        warrantyTypes: validated.warrantyTypes,
        youtubeId: validated.youtubeId,
        
        specs: [],
        tags: [],
        approvalStatus: "PENDING",
        images: {
          create: (imageUrls.length > 0 ? imageUrls : ["/images/placeholder.svg"]).map((url) => ({ url }))
        }
      }
    });

    revalidatePath("/vendor/products");
    return { success: true, message: "Product published successfully!" };
  } catch (error: any) {
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    return { error: error.message || "Failed to create product" };
  }
}

export async function updateProduct(id: string, prevState: any, formData: FormData) {
  try {
    const vendorId = await getVendorId();
    const rawData = Object.fromEntries(formData.entries());
    
    rawData.warrantyTypes = formData.getAll("warrantyTypes") as string[];

    if (rawData.priceNaira) rawData.priceNaira = String(rawData.priceNaira).replace(/,/g, "");
    if (rawData.originalPriceNaira) rawData.originalPriceNaira = String(rawData.originalPriceNaira).replace(/,/g, "");

    const validated = productSchema.parse(rawData);
    const category = await prisma.category.findUnique({ where: { slug: validated.categorySlug } });

    const imageFiles = formData.getAll("imageFiles") as File[];
    const newImageUrls: string[] = [];
    for (const file of imageFiles) {
      if (file.size > 0) newImageUrls.push(await fileToBase64(file));
    }

    const updateData: any = {
      name: validated.name,
      shortDescription: validated.shortDescription,
      description: validated.description,
      sku: validated.sku,
      priceKobo: Math.round(validated.priceNaira * 100),
      originalPriceKobo: Math.round(validated.originalPriceNaira * 100),
      stock: validated.stock,
      categoryId: category?.id,
      brandName: validated.brandName,
      model: validated.model,
      countryOfProduction: validated.countryOfProduction,
      pickupAddress: validated.pickupAddress,
      size: validated.size,
      color: validated.color,
      weightKg: validated.weightKg,
      highlights: validated.highlights,
      manufacturer: validated.manufacturer,
      warrantyDuration: validated.warrantyDuration,
      warrantyTypes: validated.warrantyTypes,
      youtubeId: validated.youtubeId,
    };

    if (newImageUrls.length > 0) {
      updateData.images = { deleteMany: {}, create: newImageUrls.map(url => ({ url })) };
    }

    await prisma.product.update({ where: { id, vendorId }, data: updateData });

    revalidatePath("/vendor/products");
    return { success: true, message: "Product saved successfully!" };
  } catch (error: any) {
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    return { error: error.message || "Failed to update product" };
  }
}

// --- BULK PRODUCT ---
const bulkProductSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  shortDescription: z.string().min(10, "Short description is too short"),
  description: z.string().min(20, "Description is too short"),
  categorySlug: z.string().min(1, "Category is required"),
  sku: z.string().min(2, "SKU is required"),
  priceNaira: z.coerce.number().min(1, "Base Price must be greater than 0"),
  originalPriceNaira: z.coerce.number().min(1, "Original Price is required"),
  stock: z.coerce.number().min(0, "Stock cannot be negative"),
  brandName: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  countryOfProduction: z.string().min(1, "Country is required"),
  pickupAddress: z.string().min(10, "Pickup address is required."),
  warrantyType: z.string().min(1, "Warranty type required for wholesale"),
});

export async function createBulkProduct(prevState: any, formData: FormData) {
  try {
    const vendorId = await getVendorId();
    const rawData = Object.fromEntries(formData.entries());
    
    // Strip commas from prices
    if (rawData.priceNaira) rawData.priceNaira = String(rawData.priceNaira).replace(/,/g, "");
    if (rawData.originalPriceNaira) rawData.originalPriceNaira = String(rawData.originalPriceNaira).replace(/,/g, "");
    
    const tiersData = formData.get("wholesaleTiers") as string;
    const parsedTiers = JSON.parse(tiersData) as { minQty: number, priceNaira: number }[];

    const validated = bulkProductSchema.parse(rawData);
    const category = await prisma.category.findUnique({ where: { slug: validated.categorySlug } });
    if (!category) return { error: "Invalid category selected" };

    const imageFiles = formData.getAll("imageFiles") as File[];
    const imageUrls: string[] = [];
    for (const file of imageFiles) {
      if (file.size > 0) {
        const url = await uploadToCloudinary(file, "isource/products");
        imageUrls.push(url);
      }
    }

    await prisma.product.create({
      data: {
        name: validated.name,
        shortDescription: validated.shortDescription,
        description: validated.description,
        slug: validated.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
        sku: validated.sku,
        publicSku: `BULK-${Date.now()}`,
        priceKobo: Math.round(validated.priceNaira * 100),
        originalPriceKobo: Math.round(validated.originalPriceNaira * 100),
        stock: validated.stock,
        vendorId: vendorId,
        categoryId: category.id,
        
        brandName: validated.brandName,
        model: validated.model,
        countryOfProduction: validated.countryOfProduction,
        pickupAddress: validated.pickupAddress,
        warrantyType: validated.warrantyType,
        
        isWholesale: true,
        specs: [],
        tags: [],
        approvalStatus: "PENDING",
        images: {
          create: (imageUrls.length > 0 ? imageUrls : ["/images/placeholder.svg"]).map((url) => ({ url }))
        },
        wholesaleTiers: {
          create: parsedTiers.map(t => ({
            minQty: t.minQty,
            priceKobo: Math.round(t.priceNaira * 100)
          }))
        }
      }
    });

    revalidatePath("/vendor/products");
    return { success: true, message: "Wholesale Listing published successfully!" };
  } catch (error: any) {
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    return { error: error.message || "Failed to create bulk product" };
  }
}

export async function deleteProduct(id: string) {
  try {
    const vendorId = await getVendorId();
    await prisma.product.delete({ where: { id, vendorId } });
    revalidatePath("/vendor/products");
    return { success: true };
  } catch (error) { return { error: "Failed to delete product" }; }
}

export async function toggleProductStatus(id: string, currentStatus: string) {
  try {
    const vendorId = await getVendorId();
    const newStatus = "PENDING"; 
    await prisma.product.update({ where: { id, vendorId }, data: { approvalStatus: newStatus } });
    await logAudit({ action: "VENDOR_PRODUCT_SUBMITTED", entityType: "Product", entityId: id, vendorId });
    revalidatePath("/vendor/products");
    return { success: true };
  } catch (error) { return { error: "Failed to update status" }; }
}
// --- BRAND REGISTRATION ---
export async function registerBrand(prevState: any, formData: FormData) {
  try {
    const vendorId = await getVendorId();
    const name = formData.get("name") as string;
    const termsAccepted = formData.get("termsAccepted") === "on";

    if (!name || name.length < 2) return { error: "Brand name is required." };
    if (!termsAccepted) return { error: "You must agree to the indemnity terms." };

    const existing = await prisma.brand.findUnique({ where: { name } });
    if (existing) return { error: "This brand is already registered." };

    const loaFile = formData.get("loaFile") as File;
    const productFiles = formData.getAll("productImages") as File[];

    if (!loaFile || loaFile.size === 0) return { error: "Letter of Authorization is required." };
    if (!productFiles || productFiles.length === 0) return { error: "At least one product image is required." };

    const loaUrl = await uploadToCloudinary(loaFile, "isource/brands/loa");
    const productImagesUrls: string[] = [];
    for (const file of productFiles) {
      if (file.size > 0) {
        const url = await uploadToCloudinary(file, "isource/brands/products");
        productImagesUrls.push(url);
      }
    }

    await prisma.brand.create({
      data: {
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        vendorId,
        loaUrl: loaUrl,
        productImages: productImagesUrls,
        termsAccepted: true,
        status: "PENDING"
      }
    });

    revalidatePath("/vendor/brands");
    revalidatePath("/vendor/products/new");
    return { success: true, message: "Brand submitted for review successfully!" };
  } catch (error: any) {
    return { error: error.message || "Failed to register brand" };
  }
}