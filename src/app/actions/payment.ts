"use server";

// This is a temporary stub to fix the build. 
// Replace this with actual Paystack integration later.
export async function initializePayment(data: any) {
  console.log("Payment initialized with:", data);
  return { 
    success: true, 
    redirectUrl: "/checkout/confirmation/mock-order-id" 
  };
}