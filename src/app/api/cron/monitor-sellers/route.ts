import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notify";
import { buildSellerIssues } from "@/lib/seller-monitor";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    // Optional CRON_SECRET protection
    const secret = process.env.CRON_SECRET;
    if (secret) {
      const auth = req.headers.get("authorization") || "";
      if (auth !== `Bearer ${secret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true },
    });

    if (admins.length === 0) {
      return NextResponse.json({ ok: true, processed: 0, alerts: 0 });
    }

    const vendors = await prisma.vendor.findMany({
      include: { user: true },
    });

    let alertsCreated = 0;

    for (const vendor of vendors) {
      const products = await prisma.product.findMany({
        where: { vendorId: vendor.id },
        select: { approvalStatus: true, stock: true },
      });

      const totalProducts = products.length;
      const liveProducts = products.filter(
        (p) => p.approvalStatus === "APPROVED"
      ).length;
      const pendingProducts = products.filter(
        (p) => p.approvalStatus === "PENDING"
      ).length;
      const outOfStockLive = products.filter(
        (p) => p.approvalStatus === "APPROVED" && p.stock <= 0
      ).length;

      const issues = buildSellerIssues({
        vendor: {
          id: vendor.id,
          name: vendor.name,
          slug: vendor.slug,
          status: vendor.status,
          logoUrl: vendor.logoUrl,
          description: vendor.description,
          afterSalesPhone: vendor.afterSalesPhone,
        },
        user: {
          name: vendor.user.name,
          email: vendor.user.email,
          lastLoginAt: vendor.user.lastLoginAt,
        },
        stats: {
          totalProducts,
          liveProducts,
          pendingProducts,
          outOfStockLive,
        },
      });

      if (issues.length === 0) continue;

      const title = `Seller Monitoring Alert: ${vendor.name}`;
      const linkUrl = `/admin/vendors/${vendor.id}`;
      const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);

      for (const admin of admins) {
        const existing = await prisma.notification.findFirst({
          where: {
            userId: admin.id,
            title,
            linkUrl,
            createdAt: { gte: twelveHoursAgo },
          },
        });
        if (existing) continue;

        const summary = issues.map((i) => `• ${i.title}`).join("\n");
        await notify({
          userId: admin.id,
          title,
          message: `Automated check found ${issues.length} issue(s) for "${vendor.name}":\n${summary}\n\nOpen seller page to review drafted messages and click Approve & Send.`,
          type: "MODERATION",
          linkUrl,
        });
        alertsCreated++;
      }
    }

    return NextResponse.json({
      ok: true,
      processed: vendors.length,
      alerts: alertsCreated,
    });
  } catch (error: any) {
    console.error("[monitor-sellers] error:", error);
    return NextResponse.json(
      { error: error.message || "Monitor failed" },
      { status: 500 }
    );
  }
}