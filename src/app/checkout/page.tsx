import { getAllProducts } from "@/lib/catalog";
import CheckoutClient from "./CheckoutClient";

export default async function CheckoutPage() {
  const allProducts = await getAllProducts();
  return <CheckoutClient allProducts={allProducts} />;
}