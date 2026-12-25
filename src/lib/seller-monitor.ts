export type SellerIssue = {
  key: string;
  title: string;
  severity: "high" | "medium" | "low";
  draftSubject: string;
  draftMessage: string;
};

export function buildSellerIssues(input: {
  vendor: {
    id: string;
    name: string;
    slug: string;
    status: string;
    logoUrl: string | null;
    description: string | null;
    afterSalesPhone: string | null;
  };
  user: {
    name: string | null;
    email: string;
    lastLoginAt: Date | null;
  };
  stats: {
    totalProducts: number;
    liveProducts: number;
    pendingProducts: number;
    outOfStockLive: number;
  };
}): SellerIssue[] {
  const { vendor, user, stats } = input;
  const issues: SellerIssue[] = [];
  const storeName = vendor.name || "your store";

  // 1. Store status not approved
  if (vendor.status !== "APPROVED") {
    const isSuspended = vendor.status === "SUSPENDED" || vendor.status === "REJECTED";
    issues.push({
      key: "vendor-status",
      title: `Store status is ${vendor.status}`,
      severity: isSuspended ? "high" : "medium",
      draftSubject: `Update on your Isource store: ${storeName}`,
      draftMessage: isSuspended
        ? `Hi ${user.name || "Seller"},\n\nYour Isource store "${storeName}" is currently ${vendor.status.toLowerCase()}. Please review your store settings or contact support to resolve this.\n\n— Isource Seller Support`
        : `Hi ${user.name || "Seller"},\n\nYour Isource store "${storeName}" is currently under review (${vendor.status}). Our team will update you once verification is complete.\n\n— Isource Seller Support`,
    });
  }

  // 2. Inactive user (>30 days since last login)
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const lastLogin = user.lastLoginAt ? new Date(user.lastLoginAt).getTime() : 0;
  if (!user.lastLoginAt || lastLogin < thirtyDaysAgo) {
    issues.push({
      key: "inactive-user",
      title: "Seller has not logged in for 30+ days",
      severity: "medium",
      draftSubject: `We miss you on Isource, ${storeName}`,
      draftMessage: `Hi ${user.name || "Seller"},\n\nWe noticed you haven't logged into your Isource Seller dashboard recently. Keeping your store active helps boost your visibility and sales.\n\nLog in to update your products and check your orders.\n\n— Isource Seller Team`,
    });
  }

  // 3. No products at all
  if (stats.totalProducts === 0) {
    issues.push({
      key: "no-products",
      title: "Store has no products listed",
      severity: "high",
      draftSubject: `Start selling on Isource: add products to ${storeName}`,
      draftMessage: `Hi ${user.name || "Seller"},\n\nYour store "${storeName}" is set up but currently has no products. Add your first product so customers can start shopping with you.\n\n— Isource Seller Team`,
    });
  }

  // 4. Pending products waiting
  if (stats.pendingProducts > 0) {
    issues.push({
      key: "pending-products",
      title: `${stats.pendingProducts} product(s) pending approval`,
      severity: "medium",
      draftSubject: `Action needed: ${stats.pendingProducts} product(s) under review`,
      draftMessage: `Hi ${user.name || "Seller"},\n\nYou have ${stats.pendingProducts} product(s) in "${storeName}" awaiting review or updates. Please check your product status and fix any issues so they can go live.\n\n— Isource Seller Team`,
    });
  }

  // 5. Out of stock live products
  if (stats.outOfStockLive > 0) {
    issues.push({
      key: "out-of-stock",
      title: `${stats.outOfStockLive} live product(s) are out of stock`,
      severity: "medium",
      draftSubject: `Restock alert: ${stats.outOfStockLive} product(s) out of stock`,
      draftMessage: `Hi ${user.name || "Seller"},\n\n${stats.outOfStockLive} of your live product(s) in "${storeName}" are out of stock. Restock them to avoid losing sales.\n\n— Isource Seller Team`,
    });
  }

  // 6. Missing profile information
  const missingProfile: string[] = [];
  if (!vendor.logoUrl) missingProfile.push("store logo");
  if (!vendor.description) missingProfile.push("store description");
  if (!vendor.afterSalesPhone) missingProfile.push("after-sales phone number");
  if (missingProfile.length > 0) {
    issues.push({
      key: "missing-profile",
      title: `Missing profile info: ${missingProfile.join(", ")}`,
      severity: "low",
      draftSubject: `Complete your Isource store profile`,
      draftMessage: `Hi ${user.name || "Seller"},\n\nPlease complete your store profile for "${storeName}". Missing: ${missingProfile.join(", ")}.\n\nA complete profile builds customer trust and improves conversion.\n\n— Isource Seller Team`,
    });
  }

  return issues;
}
