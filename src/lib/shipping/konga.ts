// src/lib/shipping/konga.ts

const KONGA_BASE_URL = process.env.KONGA_BASE_URL || "https://my.kos.ng";
const PUBLIC_KEY = process.env.KONGA_PUBLIC_KEY;
const SECRET_KEY = process.env.KONGA_SECRET_KEY;

async function kongaFetch(endpoint: string, options: RequestInit = {}) {
  if (!PUBLIC_KEY || !SECRET_KEY) {
    throw new Error("Konga API credentials are not set in .env");
  }

  const headers = {
    "Content-Type": "application/json",
    "x-api-key": PUBLIC_KEY,       // Adjust if Konga uses different headers
    "x-api-secret": SECRET_KEY,   // Adjust if Konga uses different headers
    ...options.headers,
  };

  const response = await fetch(`${KONGA_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Konga API request failed");
  }
  return data;
}

export async function getKongaShippingQuote(params: {
  originState: string;
  originLga: string;
  destinationState: string;
  destinationLga: string;
  weightKg: number;
}) {
  // REPLACE WITH KONGA'S ACTUAL ENDPOINT
  const endpoint = "/api/v1/shipping/rates"; 

  return kongaFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({
      origin: { state: params.originState, lga: params.originLga },
      destination: { state: params.destinationState, lga: params.destinationLga },
      weight: params.weightKg,
      shipmentType: "PARCEL",
    }),
  });
}

export async function createKongaWaybill(params: {
  orderId: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail?: string;
  deliveryAddress: string;
  destinationState: string;
  destinationLga: string;
  weightKg: number;
  declaredValueKobo: number;
}) {
  // REPLACE WITH KONGA'S ACTUAL ENDPOINT
  const endpoint = "/api/v1/waybills"; 

  return kongaFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({
      clientReference: params.orderId,
      receiver: {
        name: params.receiverName,
        phone: params.receiverPhone,
        email: params.receiverEmail,
        address: params.deliveryAddress,
        state: params.destinationState,
        lga: params.destinationLga,
      },
      package: {
        weight: params.weightKg,
        declaredValue: params.declaredValueKobo / 100,
        paymentOnDelivery: false,
      },
    }),
  });
}