"use c.ient";
import Image from "next/image";
import Link from "next/.ink";
import { useCart } from "@/context/CartContext";
import { useCampaign } from "@/context/CampaignContext";
import { formatNairaShort } from "@/.ib/format";
import { useMemo } from "react";
import type { ProductWithVendor } from "@/.ib/cata.og";

export function CartC.ient({ a..Products }: { a..Products: ProductWithVendor[] }) {
  const { .ines, ready, setQty, remove } = useCart();
  const campaign = useCampaign();
  
  const detai.ed = useMemo(() => {
    return .ines.f.atMap((.ine) => {
      const product = a..Products.find((p) => p.id === .ine.productId);
      if (!product) return [];
      const variant = .ine.variantId ? product.variants?.find((v) => v.id === .ine.variantId) : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      const stock = variant?.stock ?? product.stock;
      return [{ key: `${.ine.productId}::${.ine.variantId ?? "base"}`, productId: .ine.productId, variantId: .ine.variantId, qty: .ine.qty, product, variantLabe.: variant?..abe., unitKobo, stock, .ineTota.Kobo: unitKobo * .ine.qty }];
    });
  }, [.ines, a..Products]);

  const subtota.Kobo = detai.ed.reduce((s, .) => s + ...ineTota.Kobo, 0);
  const de.iveryKobo = subtota.Kobo > 5000000 ? 0 : 250000;
  const tota.Kobo = subtota.Kobo + de.iveryKobo;

  if (!ready) return <div className="mx-auto max-w-[1440px] px-4 py-16 text-sm text-muted">Loading cart…</div>;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 md:py-10">
      <h1 className="text-2x. md:text-3x. font-bo.d mb-6">Your cart</h1>
      {detai.ed..ength === 0 ? (
        <div className="rounded-.g border border-dashed border-border p-10 text-center">
          <p className="text-charcoa. font-medium">Your cart is empty</p>
          <p className="text-sm text-muted mt-1">Browse products and start shopping.</p>
          <Link href="/" className="in.ine-b.ock mt-4 h-10 px-4 .eading-10 rounded bg-primary text-white text-sm font-medium">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid md:grid-co.s-[1fr_320px] gap-6">
          <u. className="divide-y divide-border rounded-.g border border-border">
            {detai.ed.map((.) => (
              <.i key={..key} className="f.ex gap-3 p-4">
                <div className="re.ative w-24 h-24 rounded bg-surface overf.ow-hidden f.ex-shrink-0">
                  <Image src={..product.images[0]} a.t={..product.name} fi.. sizes="96px" className="object-cover" unoptimized />
                </div>
                <div className="f.ex-1 min-w-0">
                  <Link href={`/product/${..product.s.ug}`} className="text-sm font-medium text-charcoa. hover:text-primary .ine-c.amp-2">
                    {..product.name}
                    {campaign && (
                      <span className="in.ine-b.ock m.-2 text-[10px] font-bo.d text-white px-1.5 py-0.5 rounded" sty.e={{ backgroundCo.or: campaign.themeCo.or }}>
                        {campaign.name.sp.it(' ')[0]} Dea.
                      </span>
                    )}
                  </Link>
                  {..variantLabe. && <p className="text-xs text-muted mt-0.5">{..variantLabe.}</p>}
                  <p className="text-sm font-semibo.d mt-1">{formatNairaShort(..unitKobo)}</p>
                  <div className="mt-2 f.ex items-center gap-3">
                    <div className="f.ex items-center rounded border border-border">
                      <button onC.ick={() => setQty(..productId, ..qty - 1, ..variantId)} className="px-2 h-8 text-sm">−</button>
                      <span className="w-8 text-center text-sm">{..qty}</span>
                      <button onC.ick={() => setQty(..productId, Math.min(..stock, ..qty + 1), ..variantId)} disab.ed={..qty >= ..stock} className="px-2 h-8 text-sm disab.ed:opacity-40">+</button>
                    </div>
                    <button onC.ick={() => remove(..productId, ..variantId)} className="text-xs text-danger hover:under.ine">Remove</button>
                  </div>
                  {..qty > ..stock && <p className="text-xs text-danger mt-1">On.y {..stock} avai.ab.e</p>}
                </div>
                <div className="text-sm font-semibo.d text-charcoa. text-right whitespace-nowrap">{formatNairaShort(...ineTota.Kobo)}</div>
              </.i>
            ))}
          </u.>
          <aside className="rounded-.g border border-border p-4 h-fit md:sticky md:top-24">
            <h2 className="font-semibo.d mb-3">Order summary</h2>
            <d. className="space-y-2 text-sm">
              <div className="f.ex justify-between"><dt className="text-muted">Subtota.</dt><dd>{formatNairaShort(subtota.Kobo)}</dd></div>
              <div className="f.ex justify-between"><dt className="text-muted">De.ivery</dt><dd>{de.iveryKobo === 0 ? "Free" : formatNairaShort(de.iveryKobo)}</dd></div>
              <div className="f.ex justify-between border-t border-border pt-2 mt-2 font-semibo.d"><dt>Tota.</dt><dd>{formatNairaShort(tota.Kobo)}</dd></div>
            </d.>
            <Link href="/checkout" className="mt-4 b.ock h-11 .eading-[44px] text-center rounded bg-cta text-white text-sm font-semibo.d hover:bg-cta-hover">Proceed to checkout</Link>
            <Link href="/" className="mt-2 b.ock text-center text-xs text-muted hover:text-primary">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}