import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { formatNairaShort } from "@/lib/format";
import { Wallet, ArrowDownRight, ArrowUpRight, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomerWalletPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      walletTransactions: { orderBy: { createdAt: "desc" }, take: 50 }
    }
  });

  if (!user) redirect("/login");

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Wallet className="h-6 w-6 text-[#f97316]" /> Isource Wallet
        </h1>
        <p className="text-slate-500 mt-1">Manage your store credit and transaction history.</p>
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-8 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Wallet className="w-48 h-48" />
        </div>
        <div className="relative z-10">
          <p className="text-slate-300 font-medium mb-2">Available Balance</p>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            {formatNairaShort(user.walletBalanceKobo)}
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800/50 w-fit px-3 py-1.5 rounded-full">
            <ShieldCheck className="h-4 w-4 text-green-400" />
            Store Credit Only. Cannot be withdrawn to bank.
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="font-bold text-slate-900">Transaction History</h2>
        </div>
        
        {user.walletTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>No wallet transactions yet.</p>
            <p className="text-sm mt-2">Refunds for returned items will appear here.</p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {user.walletTransactions.map(tx => {
                const isCredit = tx.amountKobo > 0;
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{tx.description}</td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1 text-xs font-bold w-fit px-2 py-1 rounded ${isCredit ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {isCredit ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                        {tx.type}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${isCredit ? 'text-green-600' : 'text-slate-900'}`}>
                      {isCredit ? '+' : ''}{formatNairaShort(Number(tx.amountKobo))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}