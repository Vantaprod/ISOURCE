export type PolicySlug =
  | "terms"
  | "privacy"
  | "cookies"
  | "shipping"
  | "advertising";

export interface Policy {
  slug: PolicySlug;
  title: string;
  content: string;
  updatedAt: string;
}

export const POLICY_ROUTES: Record<PolicySlug, string> = {
  terms: "/terms",
  privacy: "/privacy",
  cookies: "/cookies",
  shipping: "/policies/shipping",
  advertising: "/policies/advertising",
};

export const POLICY_SLUGS: PolicySlug[] = [
  "terms",
  "privacy",
  "cookies",
  "shipping",
  "advertising",
];

export const POLICY_DEFAULTS: Record<
  PolicySlug,
  { title: string; content: string }
> = {
  terms: {
    title: "Terms & Conditions",
    content: `## 1. Introduction
Welcome to Isource Marketplace. By accessing or using our platform, you agree to be bound by these Terms & Conditions and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.

## 2. User Accounts
When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.

## 3. Vendor Responsibilities
Vendors are solely responsible for the products they list, the accuracy of product descriptions, and the fulfilment of orders. Isource acts as a platform connecting buyers and sellers and is not the manufacturer or direct seller of the products.

## 4. Payments and Fees
All payments are processed securely via our payment partners. Isource deducts a commission on sales as agreed upon during vendor onboarding. Shipping fees are calculated based on the shipping policy.

## 5. Returns and Refunds
Returns and refunds are governed by our Returns Policy. Buyers must initiate return requests within the specified timeframe. Refunds will be processed to the original payment method.

## 6. Limitation of Liability
In no event shall Isource, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages resulting from your use of the Service.`,
  },
  privacy: {
    title: "Privacy Policy",
    content: `## 1. Information We Collect
We collect information you provide directly, such as your name, email, phone number, delivery address, and payment details when you create an account, place an order, or contact support.

## 2. How We Use Your Information
Your information is used to process orders, deliver products, send order updates, prevent fraud, and improve our services. We do not sell your personal data.

## 3. Sharing with Sellers
When you place an order, we share relevant details (name, address, phone) with the seller to enable fulfilment and delivery.

## 4. Security
We use industry-standard encryption and secure payment partners (Paystack) to protect your data. No system is fully secure, so please keep your password private.

## 5. Your Rights
You may request access, correction, or deletion of your data at any time by contacting support.`,
  },
  cookies: {
    title: "Cookie Notice",
    content: `## 1. What Are Cookies
Cookies are small text files stored on your device when you visit Isource. We use them to keep you logged in, remember your cart, and understand how our site is used.

## 2. Types of Cookies We Use
- Essential: required for login, cart, and checkout
- Analytics: help us understand traffic and improve performance
- Marketing: measure advertising effectiveness

## 3. Managing Cookies
You can control cookies through your browser settings. Disabling essential cookies may break parts of the site (like staying logged in).`,
  },
  shipping: {
    title: "Shipping Policy",
    content: `## 1. Delivery Timelines
Orders are processed within 1-2 business days. Estimated delivery: 1-3 business days for major cities, 3-7 business days for other regions.

## 2. Shipping Fees
Shipping fees are calculated at checkout based on your delivery address and the sellers involved in your order. Orders from multiple sellers may arrive in separate packages.

## 3. Order Tracking
Once your order ships, you will receive a tracking number by email and can follow it under Account > Orders.

## 4. Pickup Option
Some sellers offer pickup at their station. Pickup details are shown at checkout before payment.`,
  },
  advertising: {
    title: "Advertising Policy",
    content: `## 1. Sponsored Products
Sponsored campaigns are reviewed for quality and compliance with Isource product guidelines. Ads that mislead or promote prohibited items will be rejected.

## 2. Billing
Sponsored campaigns are billed per click or per impression as defined at campaign setup. Funds are deducted from your Advertising Wallet.

## 3. Content Rules
Ads must accurately represent the product, use clear images, and avoid false discounts, time pressure claims, or misleading guarantees.

## 4. Suspension
Isource may pause or remove campaigns that violate policies. Refunds for paused campaigns follow the Advertising Terms.`,
  },
};