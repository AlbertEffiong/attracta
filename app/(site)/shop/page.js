import { Suspense } from "react";
import { getProducts } from "@/lib/catalog";
import ShopClient from "./ShopClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop the Collection",
  description:
    "Explore Attracta Couture — sculpted dresses, tailored suits, bridal gowns, ready-to-wear separates and bespoke commissions, made by hand in Abuja."
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">The Collection — SS26</span>
            <h1>
              Every piece,
              <br />
              <em>a signature.</em>
            </h1>
          </div>
          <p className="page-hero__copy">
            Sixteen silhouettes, one standard. Each garment is cut, stitched and
            finished by a named artisan in our Abuja atelier, in runs small
            enough to remember.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="container shop-loading">Loading the collection…</div>
        }
      >
        <ShopClient initialProducts={products} />
      </Suspense>
    </>
  );
}
