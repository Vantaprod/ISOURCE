import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { headers } from "next/headers";
import { LayoutContent } from "@/components/layout/LayoutContent";
import { getSession } from "@/lib/session";
import { getPolicy } from "@/lib/policies";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Isource",
  description: "The marketplace built for your growth.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const host = headersList.get("host") || "";
  const isDashboard = host.startsWith("admin.") || host.startsWith("logistics.") || host.startsWith("sellers.");

  const session = await getSession();
  const terms = await getPolicy("terms");

  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers termsPolicy={terms}>
          <LayoutContent isDashboard={isDashboard} user={session}>
            {children}
          </LayoutContent>
        </Providers>
      </body>
    </html>
  );
}