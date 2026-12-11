import { VendorSidebar } from "@/components/vendor/VendorSidebar"; // Adjust if your sidebar component is named differently

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  // We removed the redirect here. The middleware handles it now.
  return (
    <div className="flex min-h-screen bg-slate-50">
      <VendorSidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}