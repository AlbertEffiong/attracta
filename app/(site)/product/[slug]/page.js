import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { IconArrowRight } from "@/components/Icons";
import { categories } from "@/lib/products";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import ProductClient from "./ProductClient";

export const dynamic = "force-dynamic";

function getRelatedProducts(product, products, limit = 4) {
  if (!product) return [];
  const sameCategory = products.filter(
    (item) => item.slug !== product.slug && item.category === product.category
  );
  const others = products.filter(
    (item) =>
      item.slug !== product.slug &&
      item.category !== product.category &&
      item.gender === product.gender
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Piece not found" };
  }

  return {
    title: product.name,
    description: product.description.slice(0, 158),
    openGraph: {
      title: `${product.name} — Attracta Couture`,
      description: product.description.slice(0, 158),
      images: [{ url: product.images[0] }]
    }
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const products = await getProducts();
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const related = getRelatedProducts(product, products, 4);
  const categoryLabel =
    categories.find((category) => category.slug === product.category)?.label ||
    product.category;

  return (
    <>
      <div className="container" style={{ paddingTop: "1.6rem" }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb__sep">/</span>
          <Link href="/shop">Shop</Link>
          <span className="breadcrumb__sep">/</span>
          <Link href={`/shop?category=${product.category}`}>
            {categoryLabel}
          </Link>
          <span className="breadcrumb__sep">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
      </div>

      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="container">
          <ProductClient product={product} />
        </div>
      </section>

      <section className="section related">
        <div className="container">
          <div className="section-head">
            <div className="section-head__copy">
              <span className="eyebrow">Complete the look</span>
              <h2>
                You may also <em className="serif-italic">love.</em>
              </h2>
            </div>
            <Link href="/shop" className="link-line section-head__link">
              All pieces <IconArrowRight />
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
