import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import CartClient from "./CartClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your Bag",
  description: "Review your Attracta Couture selection and place your order.",
  robots: { index: false, follow: false }
};

export default async function CartPage() {
  const products = await getProducts();
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Your selection</span>
            <h1>
              The bag,
              <br />
              <em>considered.</em>
            </h1>
          </div>
          <p className="page-hero__copy">
            Every piece is made to order and finished by hand. Complimentary
            shipping on orders over ₦500,000. Complimentary lifetime alterations
            on every garment.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: "2.5rem" }}>
        <div className="container">
          <CartClient />
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="section-head">
            <div className="section-head__copy">
              <span className="eyebrow">While you decide</span>
              <h2>
                Perhaps also <em className="serif-italic">these.</em>
              </h2>
            </div>
            <Link href="/shop" className="link-line section-head__link">
              Continue shopping
            </Link>
          </div>
          <p className="muted" style={{ maxWidth: "32rem", fontSize: "0.88rem" }}>
            The Cielo shirt and the Seraphine gown remain the pieces our clients
            return to most. Both are made in small, continuous runs and ship
            within a week.
          </p>
          <div className="product-grid" style={{ marginTop: "2.5rem" }}>
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
