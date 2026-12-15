import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { Bell, ShieldAlert, CheckCircle, Info } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorNotificationsPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const notifications = await prisma.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Bell className="h-6 w-6 text-[#f97316]" /> Notifications
        </h1>
        <p className="text-slate-500 mt-1">Updates on your products, orders, and account.</p>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
          <Bell className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900">No notifications yet</h3>
          <p className="text-slate-500 mt-1">We'll let you know when something happens.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((note) => {
            const isModeration = note.type === "MODERATION";
            const isSystem = note.type === "SYSTEM";
            
            return (
              <div 
                key={note.id} 
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex gap-4 items-start transition-colors hover:bg-slate-50"
              >
                <div className={`p-2 rounded-lg shrink-0 ${isModeration ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  {isModeration ? <ShieldAlert className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-bold text-slate-900 text-sm truncate">{note.title}</p>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(note.createdAt).toLocaleDateString("en-NG", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {note.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}