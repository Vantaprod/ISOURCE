"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";
import { sendEmail } from "@/lib/email";
import { hasAcceptedTerms } from "@/lib/terms";
import ProductModerationEmail from "@/emails/ProductModeration";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://isource.ng";

async function getVendorId() {
  const session = await getSession();
  if (!session?.userId) throw new Error("Unauthorized");
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) throw new Error("Vendor profile not found");
  return vendor.id;
}

// Convert "12" + "years" → 144 months
function toMonths(numStr: string | null, unitStr: string | null): number | null {
  if (!numStr || !unitStr) return null;
  const n = parseInt(numStr, 10);
  if (!n || n <= 0) return null;
  return unitStr === "years" ? n * 12 : n;
}

// "144" → "12 years"
function formatMonths(total: number): string | undefined {
  if (!total || total <= 0) return undefined;
  const yrs = Math.floor(total / 12);
  const mo = total % 12;
  const parts: string[] = [];
  if (yrs > 0) parts.push(`${yrs} year${yrs > 1 ? "s" : ""}`);
  if (mo > 0) parts.push(`${mo} month${mo > 1 ? "s" : ""}`);
  return parts.join(" ");
}

function extractWarrantyData(formData: FormData) {
  const repairMonths = toMonths(formData.get("warrantyRepairNumber") as string, formData.get("warrantyRepairUnit") as string);
  const replacementMonths = toMonths(formData.get("warrantyReplacementNumber") as string, formData.get("warrantyReplacementUnit") as string);
  const manufacturerMonths = toMonths(formData.get("warrantyManufacturerNumber") as string, formData.get("warrantyManufacturerUnit") as string);
  const sellerMonths = toMonths(formData.get("warrantySellerNumber") as string, formData.get("warrantySellerUnit") as string);

  const totalMonths = [repairMonths, replacementMonths, manufacturerMonths, sellerMonths]
    .filter((m): m is number => m !== null)
    .reduce((s, m) => s + m, 0);

  return {
    repairMonths,
    replacementMonths,
    manufacturerMonths,
    sellerMonths,
    durationSummary: formatMonths(totalMonths),
  };
}

// --- AUTO MODERATION LOGIC ---
function getModerationIssues(data: any, imageUrls: string[], categorySlug: string): string[] {
  const issues: string[] = [];

  if (!imageUrls || imageUrls.length === 0 || imageUrls[0] === "/images/placeholder.svg") {
    issues.push("Missing a real product image (you must upload at least one).");
  }
  if (data.shortDescription.length < 20) {
    issues.push("Short description is too short (minimum 20 characters).");
  }
  if (data.description.length < 50) {
    issues.push("Full description is too short (minimum 50 characters).");
  }
  const isSolarOrElec =
    categorySlug.includes("solar") ||
    categorySlug.includes("electronic") ||
    categorySlug.includes("inverter");
  if (isSolarOrElec) {
    if (!data.warrantyTypes || data.warrantyTypes.length === 0) {
      issues.push("Warranty type is required for Solar/Electronics.");
    } else if (!data.warrantyRepairMonths && !data.warrantyReplacementMonths) {
      issues.push("Warranty duration is missing (e.g. 12 Months).");
    }
  }
  if (data.priceNaira < 500) {
    issues.push("Price is too low (minimum is ₦500).");
  }
  return issues;
}

// --- NOTIFICATION + EMAIL HELPER ---
async function notifyProductModeration(opts: {
  sellerUserId: string;
  product: { id: string; name: string; sku: string; slug: string };
  status: "APPROVED" | "PENDING";
  issues: string[];
}) {
  const { sellerUserId, product, status, issues } = opts;
  const isApproved = status === "APPROVED";
  const sellerEditPath = `/vendor/products/${product.id}/edit`;
  const publicPath = `/product/${product.slug}`;

  // 1) In-app notification → seller
  if (isApproved) {
    await notify({
      userId: sellerUserId,
      title: "Product Approved",
      message: `Your product "${product.name}" (SKU: ${product.sku}) is now live on Isource.`,
      type: "SYSTEM",
      linkUrl: publicPath,
    });
  } else {
    await notify({
      userId: sellerUserId,
      title: "Product Under Review",
      message: `Your product "${product.name}" (SKU: ${product.sku}) requires review. Issues: ${issues.join(", ")}`,
      type: "MODERATION",
      linkUrl: sellerEditPath,
    });
  }

  // 2) Email → seller
  const seller = await prisma.user.findUnique({
    where: { id: sellerUserId },
    select: { email: true, name: true },
  });
  if (seller?.email) {
    try {
      await sendEmail({
        to: seller.email,
        subject: isApproved
          ? `"${product.name}" is live on Isource`
          : `Action required: "${product.name}" needs review`,
        react: ProductModerationEmail({
          sellerName: seller.name ?? "Seller",
          productName: product.name,
          sku: product.sku,
          status,
          issues,
          actionUrl: isApproved ? `${APP_URL}${publicPath}` : `${APP_URL}${sellerEditPath}`,
          actionLabel: isApproved ? "View Product" : "Fix Now",
        }),
      });
    } catch (err) {
      console.error("[notifyProductModeration] email failed:", err);
    }
  }

  // 3) Admin notifications if pending
  if (!isApproved) {
    try {
      const admins = await prisma.user.findMany({
        where: { role: "ADMIN" },
        select: { id: true },
      });
      for (const admin of admins) {
        await notify({
          userId: admin.id,
          title: "Product Flagged for Review",
          message: `${seller?.name ?? "A seller"} submitted "${product.name}" (SKU: ${product.sku}). Issues: ${issues.join(", ")}`,
          type: "MODERATION",
          linkUrl: "/admin/moderation",
        });
      }
    } catch (err) {
      console.error("[notifyProductModeration] admin notify failed:", err);
    }
  }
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
  pickupAddress: z.string().min(10, "Pickup address is required."),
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
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const vendorId = await getVendorId();
    const rawData = Object.fromEntries(formData.entries());
    rawData.warrantyTypes = formData.getAll("warrantyTypes") as string[];

    if (rawData.priceNaira) rawData.priceNaira = String(rawData.priceNaira).replace(/,/g, "");
    if (rawData.originalPriceNaira) rawData.originalPriceNaira = String(rawData.originalPriceNaira).replace(/,/g, "");

    const warranty = extractWarrantyData(formData);
    rawData.warrantyDuration = warranty.durationSummary;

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

    const issues = getModerationIssues(
      { ...validated, warrantyRepairMonths: warranty.repairMonths, warrantyReplacementMonths: warranty.replacementMonths },
      imageUrls,
      validated.categorySlug
    );
    const finalStatus: "APPROVED" | "PENDING" = issues.length === 0 ? "APPROVED" : "PENDING";

    const product = await prisma.product.create({
      data: {
        name: validated.name,
        shortDescription: validated.shortDescription,
        description: validated.description,
        slug: validated.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(),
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
        warrantyRepairMonths: warranty.repairMonths,
        warrantyReplacementMonths: warranty.replacementMonths,
        warrantyManufacturerMonths: warranty.manufacturerMonths,
        warrantySellerMonths: warranty.sellerMonths,
        youtubeId: validated.youtubeId,
        specs: [],
        tags: [],
        approvalStatus: finalStatus,
        images: {
          create: (imageUrls.length > 0 ? imageUrls : ["/images/placeholder.svg"]).map((url, idx) => ({
            url,
            sortOrder: idx,
          })),
        },
      },
    });

    await logAudit({
      action: issues.length > 0 ? "VENDOR_PRODUCT_FLAGGED" : "VENDOR_PRODUCT_APPROVED",
      entityType: "Product",
      entityId: validated.sku,
      vendorId,
    });

    // Fire notifications (never blocks the save — helper already swallows errors)
    await notifyProductModeration({
      sellerUserId: session.userId,
      product: { id: product.id, name: product.name, sku: product.sku, slug: product.slug },
      status: finalStatus,
      issues,
    });

    revalidatePath("/vendor/products");

    if (issues.length > 0) {
      return { error: `Product saved but requires review. Please fix: ${issues.join(" | ")}` };
    }
    return { success: true, message: "Product published successfully!" };
  } catch (error: any) {
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    return { error: error.message || "Failed to create product" };
  }
}

export async function updateProduct(id: string, prevState: any, formData: FormData) {
  try {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const vendorId = await getVendorId();
    if (!(await hasAcceptedTerms())) {
      if (!(await hasAcceptedTerms())) {
  return { error: "You must accept the Terms & Conditions to list wholesale products." };
}
  return { error: "You must accept the Terms & Conditions to update products." };
}
    if (!(await hasAcceptedTerms())) {
  return { error: "You must accept the Terms & Conditions to list products." };
}
    const rawData = Object.fromEntries(formData.entries());
    rawData.warrantyTypes = formData.getAll("warrantyTypes") as string[];

    if (rawData.priceNaira) rawData.priceNaira = String(rawData.priceNaira).replace(/,/g, "");
    if (rawData.originalPriceNaira) rawData.originalPriceNaira = String(rawData.originalPriceNaira).replace(/,/g, "");

    const warranty = extractWarrantyData(formData);
    rawData.warrantyDuration = warranty.durationSummary;

    const validated = productSchema.parse(rawData);
    const category = await prisma.category.findUnique({ where: { slug: validated.categorySlug } });

    const imageFiles = formData.getAll("imageFiles") as File[];
    const newImageUrls: string[] = [];
    for (const file of imageFiles) {
      if (file.size > 0) {
        const url = await uploadToCloudinary(file, "isource/products");
        newImageUrls.push(url);
      }
    }

    const issues = getModerationIssues(
      { ...validated, warrantyRepairMonths: warranty.repairMonths, warrantyReplacementMonths: warranty.replacementMonths },
      newImageUrls.length > 0 ? newImageUrls : ["existing-image"],
      validated.categorySlug
    );
    const finalStatus: "APPROVED" | "PENDING" = issues.length === 0 ? "APPROVED" : "PENDING";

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
      warrantyRepairMonths: warranty.repairMonths,
      warrantyReplacementMonths: warranty.replacementMonths,
      warrantyManufacturerMonths: warranty.manufacturerMonths,
      warrantySellerMonths: warranty.sellerMonths,
      youtubeId: validated.youtubeId,
      approvalStatus: finalStatus,
    };

    if (newImageUrls.length > 0) {
      updateData.images = {
        deleteMany: {},
        create: newImageUrls.map((url, idx) => ({ url, sortOrder: idx })),
      };
    }

    const product = await prisma.product.update({ where: { id, vendorId }, data: updateData });

    await notifyProductModeration({
      sellerUserId: session.userId,
      product: { id: product.id, name: product.name, sku: product.sku, slug: product.slug },
      status: finalStatus,
      issues,
    });

    revalidatePath("/vendor/products");

    if (issues.length > 0) {
      return { error: `Product saved but requires review. Please fix: ${issues.join(" | ")}` };
    }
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
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const vendorId = await getVendorId();
    if (!(await hasAcceptedTerms())) {
  return { error: "You must accept the Terms & Conditions to register a brand." };
}
    const rawData = Object.fromEntries(formData.entries());

    if (rawData.priceNaira) rawData.priceNaira = String(rawData.priceNaira).replace(/,/g, "");
    if (rawData.originalPriceNaira) rawData.originalPriceNaira = String(rawData.originalPriceNaira).replace(/,/g, "");

    const tiersData = formData.get("wholesaleTiers") as string;
    const parsedTiers = JSON.parse(tiersData) as { minQty: number; priceNaira: number }[];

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

    const product = await prisma.product.create({
      data: {
        name: validated.name,
        shortDescription: validated.shortDescription,
        description: validated.description,
        slug: validated.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(),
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
          create: (imageUrls.length > 0 ? imageUrls : ["/images/placeholder.svg"]).map((url, idx) => ({
            url,
            sortOrder: idx,
          })),
        },
        wholesaleTiers: {
          create: parsedTiers.map((t) => ({
            minQty: t.minQty,
            priceKobo: Math.round(t.priceNaira * 100),
          })),
        },
      },
    });

    await notifyProductModeration({
      sellerUserId: session.userId,
      product: { id: product.id, name: product.name, sku: product.sku, slug: product.slug },
      status: "PENDING",
      issues: ["Wholesale listings require manual review before going live."],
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
  } catch (error) {
    return { error: "Failed to delete product" };
  }
}

export async function toggleProductStatus(id: string, currentStatus: string) {
  try {
    const vendorId = await getVendorId();
    const newStatus = "PENDING";
    await prisma.product.update({ where: { id, vendorId }, data: { approvalStatus: newStatus } });
    await logAudit({ action: "VENDOR_PRODUCT_SUBMITTED", entityType: "Product", entityId: id, vendorId });
    revalidatePath("/vendor/products");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update status" };
  }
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
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        vendorId,
        loaUrl: loaUrl,
        productImages: productImagesUrls,
        termsAccepted: true,
        status: "PENDING",
      },
    });

    revalidatePath("/vendor/brands");
    revalidatePath("/vendor/products/new");
    return { success: true, message: "Brand submitted for review successfully!" };
  } catch (error: any) {
    return { error: error.message || "Failed to register brand" };
  }
}